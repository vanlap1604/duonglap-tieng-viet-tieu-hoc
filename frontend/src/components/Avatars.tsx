import type { AvatarId } from '../types/vietnamese';

export const AVATAR_OPTIONS: Array<{ id: AvatarId; label: string; bg: string }> = [
  { id: 'owl', label: 'Cú Mèo Tri Thức', bg: '#FDEEE9' },
  { id: 'lotus', label: 'Búp Sen Hồng', bg: '#FCECF2' },
  { id: 'crane', label: 'Hạc Giấy Xanh', bg: '#E8F6F2' },
  { id: 'tiger', label: 'Hổ Con Dũng Cảm', bg: '#FEF4E0' },
  { id: 'rabbit', label: 'Thỏ Ngọc Chăm Chỉ', bg: '#EFF2FC' },
  { id: 'dragon', label: 'Rồng Nhí Lạc Hồng', bg: '#F6EEF8' },
];

export function MascotAvatar({ avatar, size = 34 }: { avatar: AvatarId; size?: number }) {
  const palette: Record<AvatarId, { bg: string; main: string; accent: string; cheek: string }> = {
    owl: { bg: '#FCE7DC', main: '#9C5B34', accent: '#E59A3B', cheek: '#F29A86' },
    lotus: { bg: '#FCE7F0', main: '#D4577A', accent: '#2B8A6E', cheek: '#F6A5BE' },
    crane: { bg: '#E4F5EF', main: '#2B8A6E', accent: '#E07A2F', cheek: '#F4A999' },
    tiger: { bg: '#FDF0D5', main: '#D97B29', accent: '#6B3E1D', cheek: '#F49D7E' },
    rabbit: { bg: '#EAEFFD', main: '#5D73C5', accent: '#E58A9B', cheek: '#F5AEB9' },
    dragon: { bg: '#F3E8FA', main: '#7E4F9E', accent: '#E5A132', cheek: '#F4A29E' },
  };
  const c = palette[avatar] ?? palette.owl;

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="24" cy="24" r="23" fill={c.bg} stroke={c.main} strokeWidth="1.5" strokeOpacity="0.25" />
      {avatar === 'owl' && (
        <>
          <ellipse cx="24" cy="28" rx="13" ry="12" fill={c.main} />
          <path d="M13 17 L17 11 L21 16 Z M35 17 L31 11 L27 16 Z" fill={c.main} />
          <circle cx="19" cy="24" r="5.2" fill="#FFFDF8" stroke={c.accent} strokeWidth="1.6" />
          <circle cx="29" cy="24" r="5.2" fill="#FFFDF8" stroke={c.accent} strokeWidth="1.6" />
          <circle cx="19" cy="24" r="2.2" fill="#241E1A" />
          <circle cx="29" cy="24" r="2.2" fill="#241E1A" />
          <polygon points="24,26 21.5,30 26.5,30" fill={c.accent} />
        </>
      )}
      {avatar === 'lotus' && (
        <>
          <path d="M24 11 C28 18 29 25 24 34 C19 25 20 18 24 11 Z" fill={c.main} />
          <path d="M16 16 C21 20 22 27 21 34 C14 30 12 22 16 16 Z" fill="#E97D9D" />
          <path d="M32 16 C27 20 26 27 27 34 C34 30 36 22 32 16 Z" fill="#E97D9D" />
          <ellipse cx="24" cy="36" rx="12" ry="3.5" fill={c.accent} />
          <circle cx="21" cy="25" r="1.4" fill="#241E1A" />
          <circle cx="27" cy="25" r="1.4" fill="#241E1A" />
          <path d="M22 28 Q24 30 26 28" stroke="#241E1A" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </>
      )}
      {avatar === 'crane' && (
        <>
          <polygon points="10,27 24,15 37,22 26,33" fill="#FFFDF8" stroke={c.main} strokeWidth="1.6" />
          <polygon points="24,15 34,11 30,20" fill={c.main} />
          <polygon points="34,11 39,13 33,15" fill={c.accent} />
          <circle cx="31.5" cy="13.5" r="1.3" fill="#FFFDF8" />
        </>
      )}
      {avatar === 'tiger' && (
        <>
          <circle cx="14" cy="15" r="4.5" fill={c.main} />
          <circle cx="34" cy="15" r="4.5" fill={c.main} />
          <circle cx="24" cy="26" r="12.5" fill={c.main} />
          <ellipse cx="24" cy="30" rx="6.5" ry="4.5" fill="#FFF7E8" />
          <path d="M21 15 L24 18 L27 15" stroke={c.accent} strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="19" cy="24" r="2" fill="#241E1A" />
          <circle cx="29" cy="24" r="2" fill="#241E1A" />
          <polygon points="24,27 22,29.5 26,29.5" fill={c.accent} />
        </>
      )}
      {avatar === 'rabbit' && (
        <>
          <ellipse cx="18.5" cy="15" rx="3.4" ry="8.5" fill="#FFFDF8" stroke={c.main} strokeWidth="1.5" />
          <ellipse cx="29.5" cy="15" rx="3.4" ry="8.5" fill="#FFFDF8" stroke={c.main} strokeWidth="1.5" />
          <ellipse cx="18.5" cy="15" rx="1.6" ry="5.5" fill={c.accent} />
          <ellipse cx="29.5" cy="15" rx="1.6" ry="5.5" fill={c.accent} />
          <circle cx="24" cy="28" r="11" fill="#FFFDF8" stroke={c.main} strokeWidth="1.5" />
          <circle cx="20" cy="26.5" r="1.8" fill="#241E1A" />
          <circle cx="28" cy="26.5" r="1.8" fill="#241E1A" />
          <circle cx="24" cy="29.5" r="1.5" fill={c.accent} />
        </>
      )}
      {avatar === 'dragon' && (
        <>
          <path d="M16 14 L18 9 L21 15 Z M32 14 L30 9 L27 15 Z" fill={c.accent} />
          <circle cx="24" cy="26" r="12" fill={c.main} />
          <ellipse cx="24" cy="31" rx="8" ry="5" fill="#F9E5B4" />
          <circle cx="19" cy="23.5" r="2.2" fill="#FFFDF8" />
          <circle cx="29" cy="23.5" r="2.2" fill="#FFFDF8" />
          <circle cx="19" cy="23.5" r="1.1" fill="#241E1A" />
          <circle cx="29" cy="23.5" r="1.1" fill="#241E1A" />
          <path d="M21 31 Q24 33.5 27 31" stroke="#6B3E1D" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
