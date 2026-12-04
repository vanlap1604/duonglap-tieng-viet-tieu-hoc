import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { AvatarId, Grade, StudentProfile } from '../types/vietnamese';
import { AVATAR_OPTIONS, MascotAvatar } from './Avatars';

interface ProfileModalProps {
  profiles: StudentProfile[];
  activeProfileId: string;
  onSelect: (id: string) => void;
  onCreate: (name: string, grade: Grade, avatar: AvatarId) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function ProfileModal({
  profiles,
  activeProfileId,
  onSelect,
  onCreate,
  onDelete,
  onClose,
}: ProfileModalProps) {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<Grade>(1);
  const [avatar, setAvatar] = useState<AvatarId>('owl');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), grade, avatar);
    setName('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>Hồ sơ Học sinh</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          Mỗi bé trong nhà có thể tạo hồ sơ riêng để lưu tiến độ học từng khối lớp, sao thưởng và sổ Tập làm văn riêng biệt.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {profiles.map((p) => {
            const isActive = p.id === activeProfileId;
            return (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 14,
                  border: `1.5px solid ${isActive ? 'var(--brand-primary)' : 'var(--border-soft)'}`,
                  background: isActive ? 'var(--brand-primary-soft)' : 'var(--bg-paper)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(p.id);
                    onClose();
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    flex: 1,
                  }}
                >
                  <MascotAvatar avatar={p.avatar} size={38} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{p.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                      Lớp {p.grade} · {p.stars} sao · {Object.keys(p.lessonProgress).length} bài đã học
                    </div>
                  </div>
                </button>
                {profiles.length > 1 && (
                  <button
                    type="button"
                    className="icon-btn"
                    title="Xoá hồ sơ này"
                    onClick={() => onDelete(p.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAdd} style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 16 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800 }}>Thêm hồ sơ bé mới</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 10, marginBottom: 12 }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên bé (ví dụ: Bé Gia Hân)"
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                fontSize: 14,
              }}
            />
            <select
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value) as Grade)}
              style={{
                padding: '9px 10px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                fontSize: 14,
                background: '#fff',
              }}
            >
              {[1, 2, 3, 4, 5].map((g) => (
                <option key={g} value={g}>
                  Lớp {g}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {AVATAR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAvatar(opt.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 8px',
                  borderRadius: 10,
                  border: `1.5px solid ${avatar === opt.id ? 'var(--brand-primary)' : 'var(--border-soft)'}`,
                  background: avatar === opt.id ? 'var(--brand-primary-soft)' : '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <MascotAvatar avatar={opt.id} size={26} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{opt.label.split(' ')[0]} {opt.label.split(' ')[1]}</span>
              </button>
            ))}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={!name.trim()}>
            <Plus size={16} /> Tạo hồ sơ học tập
          </button>
        </form>
      </div>
    </div>
  );
}
