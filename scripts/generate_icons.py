#!/usr/bin/env python3
"""
Generate transparent PNG, multi-resolution Windows ICO, and x86_64 COFF .rsrc (.syso)
so DuongLap-ToanTieuHoc.exe embeds the custom DuongLap Kid Studio owl teacher icon
at Win32 resource ID 1 (matching go-webview2's IconId: 1).
"""

from __future__ import annotations

import io
import os
import struct
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter


def make_transparent_squircle(src_path: Path, out_size: int = 512) -> Image.Image:
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size

    # Detect bounding box of non-white pixels (the teal squircle icon)
    rgb = img.convert("RGB")
    bg = Image.new("RGB", (w, h), (255, 255, 255))
    diff = ImageChops.difference(rgb, bg).convert("L")
    mask = diff.point(lambda p: 255 if p > 18 else 0)
    bbox = mask.getbbox()
    if bbox:
        left, top, right, bottom = bbox
        # Make square centered on bbox with a tiny inset to remove white halo
        bw = right - left
        bh = bottom - top
        side = max(bw, bh)
        cx = (left + right) / 2
        cy = (top + bottom) / 2
        inset = max(2, int(side * 0.008))
        half = side / 2 - inset
        crop_box = (
            max(0, int(round(cx - half))),
            max(0, int(round(cy - half))),
            min(w, int(round(cx + half))),
            min(h, int(round(cy + half))),
        )
        img = img.crop(crop_box)

    img = img.resize((out_size, out_size), Image.Resampling.LANCZOS)

    # Apply crisp supersampled rounded-square alpha mask matching the squircle shape
    ss = 4
    big = out_size * ss
    alpha = Image.new("L", (big, big), 0)
    draw = ImageDraw.Draw(alpha)
    radius = int(big * 0.225)
    pad = int(big * 0.015)
    draw.rounded_rectangle(
        [pad, pad, big - pad, big - pad],
        radius=radius,
        fill=255,
    )
    alpha = alpha.resize((out_size, out_size), Image.Resampling.LANCZOS)

    # Slightly feather edge by 0.3px for smooth Windows taskbar anti-aliasing
    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.35))
    img.putalpha(alpha)
    return img


def build_ico_bytes(base_img: Image.Image, sizes: list[int]) -> tuple[bytes, list[tuple[int, bytes]]]:
    """
    Build a standards-compliant Windows .ico using PNG-encoded frames (supported since Windows Vista)
    for 256px and 32-bit RGBA BMP DIBs for <=128px so even legacy shell APIs render crisp icons.
    """
    entries: list[tuple[int, bytes]] = []
    for sz in sizes:
        resized = base_img.resize((sz, sz), Image.Resampling.LANCZOS)
        if sz >= 256:
            buf = io.BytesIO()
            resized.save(buf, format="PNG", optimize=True)
            entries.append((sz, buf.getvalue()))
        else:
            # 32-bit BGRA bottom-up DIB + 1bpp AND mask (standard Win32 RT_ICON format)
            dib = io.BytesIO()
            # BITMAPINFOHEADER (40 bytes): biHeight is 2 * sz (XOR + AND masks)
            dib.write(
                struct.pack(
                    "<IIIHHIIIIII",
                    40,          # biSize
                    sz,          # biWidth
                    sz * 2,      # biHeight (XOR + AND)
                    1,           # biPlanes
                    32,          # biBitCount
                    0,           # biCompression (BI_RGB)
                    sz * sz * 4, # biSizeImage
                    0, 0, 0, 0,  # ppm / colors
                )
            )
            pixels = resized.load()
            for y in range(sz - 1, -1, -1):
                for x in range(sz):
                    r, g, b, a = pixels[x, y]
                    dib.write(struct.pack("BBBB", b, g, r, a))
            # AND mask: 1 bit per pixel, padded to 4-byte boundary per row
            row_bytes = ((sz + 31) // 32) * 4
            for y in range(sz - 1, -1, -1):
                row = bytearray(row_bytes)
                for x in range(sz):
                    _, _, _, a = pixels[x, y]
                    if a < 128:
                        row[x // 8] |= 0x80 >> (x % 8)
                dib.write(row)
            entries.append((sz, dib.getvalue()))

    # Assemble ICO file: ICONDIR (6 bytes) + ICONDIRENTRY[] (16 bytes each) + image payloads
    out = io.BytesIO()
    out.write(struct.pack("<HHH", 0, 1, len(entries)))
    offset = 6 + 16 * len(entries)
    for sz, payload in entries:
        w_byte = 0 if sz >= 256 else sz
        h_byte = 0 if sz >= 256 else sz
        out.write(
            struct.pack(
                "<BBBBHHII",
                w_byte,
                h_byte,
                0,
                0,
                1,
                32,
                len(payload),
                offset,
            )
        )
        offset += len(payload)
    for _, payload in entries:
        out.write(payload)
    return out.getvalue(), entries


def build_coff_rsrc_syso(entries: list[tuple[int, bytes]], group_icon_id: int = 1) -> bytes:
    """
    Build a minimal, 100% spec-compliant Windows AMD64 COFF object (.syso)
    containing a single `.rsrc` section with:
      - Type 3 (RT_ICON): IDs 1..N
      - Type 14 (RT_GROUP_ICON): ID `group_icon_id`
    Using IMAGE_REL_AMD64_ADDR32NB (type 3) relocations for DataEntry RVA fields,
    which the Go internal PE linker resolves cleanly into the executable's PE .rsrc.
    """
    RT_ICON = 3
    RT_GROUP_ICON = 14
    LANG_NEUTRAL = 0x0409  # en-US / standard Win32 default

    # Build GRPICONDIR payload for RT_GROUP_ICON
    grp = io.BytesIO()
    grp.write(struct.pack("<HHH", 0, 1, len(entries)))
    for idx, (sz, payload) in enumerate(entries, start=1):
        w_byte = 0 if sz >= 256 else sz
        h_byte = 0 if sz >= 256 else sz
        grp.write(
            struct.pack(
                "<BBBBHHIH",
                w_byte,
                h_byte,
                0,
                0,
                1,
                32,
                len(payload),
                idx,  # nID matching RT_ICON ID
            )
        )
    grp_bytes = grp.getvalue()

    # Tree structure:
    # Root dir: 2 entries (RT_ICON=3, RT_GROUP_ICON=14)
    # Level 2 (Type=3): N entries (IDs 1..N)
    # Level 2 (Type=14): 1 entry (ID=group_icon_id)
    # Level 3 (Language dirs): N + 1 dirs, each with 1 entry (LANG_NEUTRAL)
    # Data entries: N + 1 IMAGE_RESOURCE_DATA_ENTRY (16 bytes each)
    # Raw payloads: aligned to 4 bytes

    n_icons = len(entries)
    total_leaves = n_icons + 1

    def dir_size(num_entries: int) -> int:
        return 16 + 8 * num_entries

    off_root = 0
    off_type_icon = off_root + dir_size(2)
    off_type_grp = off_type_icon + dir_size(n_icons)
    off_lang_start = off_type_grp + dir_size(1)
    off_data_entries = off_lang_start + total_leaves * dir_size(1)
    off_payloads = off_data_entries + total_leaves * 16

    rsrc = bytearray()

    def write_dir_header(num_id_entries: int) -> None:
        rsrc.extend(struct.pack("<IIHHHH", 0, 0, 0, 0, 0, num_id_entries))

    def write_dir_entry(entry_id: int, offset_val: int, is_subdir: bool) -> None:
        val = (offset_val | 0x80000000) if is_subdir else offset_val
        rsrc.extend(struct.pack("<II", entry_id, val))

    # 1. Root directory (sorted ascending by ID: 3, 14)
    write_dir_header(2)
    write_dir_entry(RT_ICON, off_type_icon, True)
    write_dir_entry(RT_GROUP_ICON, off_type_grp, True)

    # 2. RT_ICON directory (IDs 1..n_icons)
    write_dir_header(n_icons)
    for i in range(n_icons):
        write_dir_entry(i + 1, off_lang_start + i * dir_size(1), True)

    # 3. RT_GROUP_ICON directory (ID = group_icon_id)
    write_dir_header(1)
    write_dir_entry(group_icon_id, off_lang_start + n_icons * dir_size(1), True)

    # 4. Language directories
    for leaf_idx in range(total_leaves):
        write_dir_header(1)
        write_dir_entry(LANG_NEUTRAL, off_data_entries + leaf_idx * 16, False)

    # 5. Compute payload offsets (4-byte aligned) and emit IMAGE_RESOURCE_DATA_ENTRY + relocations
    all_payloads = [p for _, p in entries] + [grp_bytes]
    relocations: list[tuple[int, int, int]] = []  # (VirtualAddress, SymbolTableIndex, Type)

    payload_blob = bytearray()
    for leaf_idx, data in enumerate(all_payloads):
        while len(payload_blob) % 4 != 0:
            payload_blob.append(0)
        data_rva_in_rsrc = off_payloads + len(payload_blob)
        entry_offset = len(rsrc)
        # OffsetToData field needs IMAGE_REL_AMD64_ADDR32NB (type 3) relocation against `.rsrc` symbol (index 0)
        relocations.append((entry_offset, 0, 3))
        rsrc.extend(struct.pack("<IIII", data_rva_in_rsrc, len(data), 0, 0))
        payload_blob.extend(data)

    rsrc.extend(payload_blob)
    while len(rsrc) % 4 != 0:
        rsrc.append(0)

    # Assemble COFF file for IMAGE_FILE_MACHINE_AMD64 (0x8664)
    # Header (20) + 1 Section Header (40) + .rsrc data + relocations (10*N) + 1 Symbol (18) + String Table (4)
    coff_header_size = 20
    sec_header_size = 40
    raw_data_ptr = coff_header_size + sec_header_size
    reloc_ptr = raw_data_ptr + len(rsrc)
    symtab_ptr = reloc_ptr + len(relocations) * 10

    coff = bytearray()
    # COFF File Header
    coff.extend(
        struct.pack(
            "<HHIIIHH",
            0x8664,           # Machine: AMD64
            1,                # NumberOfSections
            0,                # TimeDateStamp
            symtab_ptr,       # PointerToSymbolTable
            1,                # NumberOfSymbols (just `.rsrc`)
            0,                # SizeOfOptionalHeader
            0x0104,           # Characteristics (LINE_NUMS_STRIPPED | 32BIT_MACHINE / standard COFF obj)
        )
    )

    # Section Header for ".rsrc"
    IMAGE_SCN_CNT_INITIALIZED_DATA = 0x00000040
    IMAGE_SCN_MEM_READ = 0x40000000
    IMAGE_SCN_ALIGN_4BYTES = 0x00300000
    characteristics = IMAGE_SCN_CNT_INITIALIZED_DATA | IMAGE_SCN_MEM_READ | IMAGE_SCN_ALIGN_4BYTES

    coff.extend(
        struct.pack(
            "<8sIIIIIIHHI",
            b".rsrc\x00\x00\x00",
            0,                   # VirtualSize (0 in COFF object)
            0,                   # VirtualAddress
            len(rsrc),           # SizeOfRawData
            raw_data_ptr,        # PointerToRawData
            reloc_ptr,           # PointerToRelocations
            0,                   # PointerToLinenumbers
            len(relocations),    # NumberOfRelocations
            0,                   # NumberOfLinenumbers
            characteristics,
        )
    )

    # Section raw data
    coff.extend(rsrc)

    # Relocations
    for vaddr, sym_idx, rel_type in relocations:
        coff.extend(struct.pack("<IIH", vaddr, sym_idx, rel_type))

    # Symbol table: 1 section symbol for `.rsrc` (18 bytes)
    coff.extend(
        struct.pack(
            "<8sIhHBB",
            b".rsrc\x00\x00\x00",
            0,    # Value
            1,    # SectionNumber (1-based)
            0,    # Type
            3,    # StorageClass: IMAGE_SYM_CLASS_STATIC
            0,    # NumberOfAuxSymbols
        )
    )

    # String table (4-byte length = 4, empty)
    coff.extend(struct.pack("<I", 4))
    return bytes(coff)


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    src_path = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "desktop" / "assets" / "app-icon-source.png"
    if not src_path.exists():
        raise SystemExit(f"Source icon not found: {src_path}")

    icon_512 = make_transparent_squircle(src_path, 512)

    # Save master transparent icon + frontend assets
    assets_dir = root / "desktop" / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)
    icon_512.save(assets_dir / "app-icon-source.png", format="PNG", optimize=True)

    pub_dir = root / "frontend" / "public"
    pub_dir.mkdir(parents=True, exist_ok=True)
    icon_256 = icon_512.resize((256, 256), Image.Resampling.LANCZOS)
    icon_256.save(pub_dir / "app-icon.png", format="PNG", optimize=True)

    # Multi-size favicon.ico for web/webview tab
    favicon_bytes, _ = build_ico_bytes(icon_512, [16, 32, 48, 64])
    (pub_dir / "favicon.ico").write_bytes(favicon_bytes)

    # Full multi-resolution Windows app.ico + COFF .syso embedded at IconId = 1
    win_sizes = [16, 24, 32, 48, 64, 128, 256]
    ico_bytes, entries = build_ico_bytes(icon_512, win_sizes)
    (assets_dir / "app.ico").write_bytes(ico_bytes)

    syso_bytes = build_coff_rsrc_syso(entries, group_icon_id=1)
    syso_path = root / "desktop" / "rsrc_windows_amd64.syso"
    syso_path.write_bytes(syso_bytes)

    print(f"Generated app-icon.png ({(pub_dir / 'app-icon.png').stat().st_size} B)")
    print(f"Generated app.ico ({len(ico_bytes)} B, sizes={win_sizes})")
    print(f"Generated {syso_path.name} ({len(syso_bytes)} B)")


if __name__ == "__main__":
    main()
