import {
  AlertTriangle,
  Download,
  Lock,
  PlayCircle,
  RotateCcw,
  Save,
  ShieldCheck,
  Unlock,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GRADE_METAS, getLessonById, getLessonsByGrade } from '../data/curriculum';
import { sanitizeState } from '../engine/storage';
import type { AppState, Grade, StudentProfile } from '../types/vietnamese';

interface ParentDashboardProps {
  state: AppState;
  profile: StudentProfile;
  onUpdateProfileInfo: (name: string, grade: Grade) => void;
  onToggleParentGate: () => void;
  onStartWeakReview: (lessonIds: string[]) => void;
  onImportState: (nextState: AppState) => void;
  onResetAll: () => void;
}

export function ParentDashboard({
  state,
  profile,
  onUpdateProfileInfo,
  onToggleParentGate,
  onStartWeakReview,
  onImportState,
  onResetAll,
}: ParentDashboardProps) {
  const [gateNums] = useState(() => [Math.floor(Math.random() * 5) + 4, Math.floor(Math.random() * 5) + 5]);
  const [gateInput, setGateInput] = useState('');
  const [unlocked, setUnlocked] = useState(!state.parentGateEnabled);
  const [gateErr, setGateErr] = useState('');

  const [editName, setEditName] = useState(profile.name);
  const [editGrade, setEditGrade] = useState<Grade>(profile.grade);
  const [savedNotice, setSavedNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const weakLessons = useMemo(() => {
    return Object.values(profile.lessonProgress)
      .filter((lp) => lp.attempts > 0 && (lp.correct / lp.attempts) * 100 < 75)
      .map((lp) => ({
        progress: lp,
        lesson: getLessonById(lp.lessonId),
        pct: Math.round((lp.correct / Math.max(1, lp.attempts)) * 100),
      }))
      .filter((item) => Boolean(item.lesson));
  }, [profile.lessonProgress]);

  const totalAttempts = useMemo(
    () => profile.sessions.reduce((acc, s) => acc + s.total, 0),
    [profile.sessions],
  );
  const totalCorrect = useMemo(
    () => profile.sessions.reduce((acc, s) => acc + s.correct, 0),
    [profile.sessions],
  );
  const avgAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const last7Days = useMemo(() => {
    const days: Array<{ label: string; minutes: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({
        label: `${d.getDate()}/${d.getMonth() + 1}`,
        minutes: profile.dailyStudyMinutes[key] ?? 0,
      });
    }
    return days;
  }, [profile.dailyStudyMinutes]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duonglap-tieng-viet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = sanitizeState(JSON.parse(String(reader.result)));
        onImportState(parsed);
        setSavedNotice('Đã khôi phục dữ liệu sao lưu thành công!');
      } catch {
        setSavedNotice('Tệp JSON sao lưu không hợp lệ.');
      }
    };
    reader.readAsText(file);
  };

  if (state.parentGateEnabled && !unlocked) {
    const expected = gateNums[0] * gateNums[1];
    return (
      <div className="paper-card" style={{ maxWidth: 460, margin: '24px auto', textAlign: 'center' }}>
        <ShieldCheck size={38} color="var(--brand-primary)" />
        <h1 style={{ margin: '10px 0 6px', fontSize: 22, fontWeight: 900 }}>Khóa Bảo Vệ Góc Phụ Huynh</h1>
        <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--ink-secondary)' }}>
          Phụ huynh vui lòng giải phép tính nhanh dưới đây để xem thống kê và cài đặt:
        </p>
        <div style={{ fontSize: 26, fontWeight: 900, marginBottom: 14, color: 'var(--brand-primary)' }}>
          {gateNums[0]} × {gateNums[1]} = ?
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (Number(gateInput.trim()) === expected) {
              setUnlocked(true);
              setGateErr('');
            } else {
              setGateErr('Kết quả chưa đúng, phụ huynh vui lòng thử lại!');
            }
          }}
          style={{ display: 'flex', gap: 8, justifyContent: 'center' }}
        >
          <input
            type="number"
            value={gateInput}
            onChange={(e) => setGateInput(e.target.value)}
            placeholder="Nhập đáp số"
            style={{
              width: 150,
              padding: '10px 12px',
              borderRadius: 10,
              border: '1.5px solid var(--border-strong)',
              fontSize: 16,
              fontWeight: 800,
              textAlign: 'center',
            }}
          />
          <button type="submit" className="btn btn-primary">
            <Unlock size={16} /> Mở khóa
          </button>
        </form>
        {gateErr && <p style={{ color: 'var(--danger)', fontSize: 13.5, marginTop: 10 }}>{gateErr}</p>}
      </div>
    );
  }

  const maxMinutes = Math.max(15, ...last7Days.map((d) => d.minutes));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div className="paper-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div className="hero-kicker">Góc Phụ Huynh & Giáo Viên</div>
          <h1 style={{ margin: 0, fontSize: 23, fontWeight: 900 }}>Báo Cáo Học Tập Của {profile.name}</h1>
        </div>
        <button type="button" className="btn btn-soft btn-sm" onClick={onToggleParentGate}>
          {state.parentGateEnabled ? <Lock size={14} /> : <Unlock size={14} />}
          Khóa phụ huynh: {state.parentGateEnabled ? 'Đang bật' : 'Đang tắt'}
        </button>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        <div className="card">
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>Bài học đã mở / luyện</div>
          <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--brand-primary)' }}>
            {Object.keys(profile.lessonProgress).length}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>Tỉ lệ trả lời đúng</div>
          <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--brand-jade)' }}>{avgAccuracy}%</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>Bài Chính tả / Tập viết</div>
          <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--brand-sky)' }}>
            {profile.dictationsCompleted} / {profile.handwritingCompleted}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>Bài Tập làm văn đã lưu</div>
          <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--brand-gold)' }}>{profile.essays.length}</div>
        </div>
      </div>

      {/* Weak Skills + Study Time */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Bài học bé cần ôn lại (&lt;75%)</h2>
            {weakLessons.length > 0 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onStartWeakReview(weakLessons.map((w) => w.progress.lessonId))}
              >
                <PlayCircle size={14} /> Ôn tập ngay
              </button>
            )}
          </div>
          {weakLessons.length === 0 ? (
            <p style={{ margin: 0, fontSize: 14, color: 'var(--brand-jade)', fontWeight: 700 }}>
              Chưa phát hiện bài học nào dưới 75%. Bé đang học rất vững vàng!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {weakLessons.map((w) => (
                <div
                  key={w.progress.lessonId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: 'var(--danger-soft)',
                    fontSize: 13.5,
                  }}
                >
                  <span>
                    <strong>Lớp {w.lesson!.grade}:</strong> {w.lesson!.lessonNumber} – {w.lesson!.title}
                  </span>
                  <strong style={{ color: 'var(--danger)' }}>{w.pct}%</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 800 }}>Thời gian học 7 ngày gần nhất (phút)</h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 120 }}>
            {last7Days.map((d) => (
              <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-secondary)' }}>{d.minutes}p</span>
                <div
                  style={{
                    width: '100%',
                    height: `${Math.max(8, Math.round((d.minutes / maxMinutes) * 82))}px`,
                    background: d.minutes > 0 ? 'var(--brand-jade)' : 'var(--bg-subtle)',
                    borderRadius: 8,
                  }}
                />
                <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Progress by Grade */}
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 800 }}>Tiến độ theo 5 Khối Lớp (SGK Kết nối tri thức)</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {GRADE_METAS.map((m) => {
            const lessons = getLessonsByGrade(m.grade);
            const done = lessons.filter((l) => Boolean(profile.lessonProgress[l.id])).length;
            const pct = Math.round((done / Math.max(1, lessons.length)) * 100);
            return (
              <div key={m.grade}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                  <span>{m.label}</span>
                  <span>
                    {done}/{lessons.length} bài ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: m.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mistakes History */}
      {profile.mistakes.length > 0 && (
        <div className="card">
          <h2 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800 }}>
            Câu bé từng làm nhầm gần đây ({profile.mistakes.length} câu)
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {profile.mistakes.slice(0, 8).map((m) => (
              <div
                key={m.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--bg-paper)',
                  border: '1px solid var(--border-soft)',
                  fontSize: 13.5,
                }}
              >
                <div style={{ fontWeight: 800 }}>{m.prompt}</div>
                <div style={{ marginTop: 2 }}>
                  Bé trả lời: <span style={{ color: 'var(--danger)', fontWeight: 700 }}>{m.userAnswer}</span> · Đáp án:{' '}
                  <span style={{ color: 'var(--brand-jade)', fontWeight: 800 }}>{m.correctAnswer}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile Settings & Data Backup / Reset */}
      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 800 }}>Cài đặt Hồ sơ & Quản lý Dữ liệu Phần mềm</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              border: '1px solid var(--border-strong)',
              fontSize: 14,
              fontWeight: 700,
              minWidth: 200,
            }}
          />
          <select
            value={editGrade}
            onChange={(e) => setEditGrade(Number(e.target.value) as Grade)}
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              border: '1px solid var(--border-strong)',
              fontSize: 14,
              background: '#fff',
              fontWeight: 700,
            }}
          >
            {[1, 2, 3, 4, 5].map((g) => (
              <option key={g} value={g}>
                Lớp {g}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-jade btn-sm"
            onClick={() => {
              onUpdateProfileInfo(editName, editGrade);
              setSavedNotice('Đã cập nhật tên và khối lớp của bé!');
              window.setTimeout(() => setSavedNotice(''), 3000);
            }}
          >
            <Save size={14} /> Lưu thông tin
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExport}>
            <Download size={14} /> Xuất tệp sao lưu (.json)
          </button>

          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Nhập tệp sao lưu (.json)
            <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
          </label>

          {!confirmReset ? (
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Reset phần mềm về mặc định
            </button>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--danger-soft)', padding: '6px 10px', borderRadius: 10 }}>
              <AlertTriangle size={15} color="var(--danger)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--danger)' }}>Xoá toàn bộ tiến độ?</span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
              >
                Xác nhận Reset
              </button>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setConfirmReset(false)}>
                Huỷ
              </button>
            </div>
          )}
        </div>

        {savedNotice && (
          <div className="feedback-banner ok" style={{ marginTop: 12, fontSize: 13.5, fontWeight: 700 }}>
            {savedNotice}
          </div>
        )}
      </div>
    </div>
  );
}
