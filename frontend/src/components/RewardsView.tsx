import { Award, BookOpen, Flame, Lock, Star, Trophy } from 'lucide-react';
import { BADGE_DEFS, getRankInfo } from '../engine/gamification';
import type { StudentProfile } from '../types/vietnamese';
import { MascotAvatar } from './Avatars';

interface RewardsViewProps {
  profile: StudentProfile;
}

export function RewardsView({ profile }: RewardsViewProps) {
  const rank = getRankInfo(profile.xp);
  const unlockedSet = new Set(profile.unlockedBadges);
  const lessonsStudied = Object.keys(profile.lessonProgress).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Rank Banner */}
      <section className="paper-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <MascotAvatar avatar={profile.avatar} size={68} />
          <div>
            <div className="hero-kicker">Danh hiệu Cấp {rank.level} / 10</div>
            <h1 style={{ margin: '0 0 4px', fontSize: 25, fontWeight: 800 }}>{rank.title}</h1>
            <div style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>
              {profile.name} · Lớp {profile.grade} · <strong>{profile.xp} XP</strong>
              {rank.nextXp > rank.minXp && ` (còn ${rank.nextXp - profile.xp} XP để thăng cấp)`}
            </div>
            <div className="progress-track" style={{ width: 280, maxWidth: '100%', marginTop: 8 }}>
              <div className="progress-fill" style={{ width: `${rank.progressPct}%` }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(96px, 1fr))', gap: 10 }}>
          <div className="card" style={{ padding: '12px 14px', textAlign: 'center' }}>
            <Star size={20} fill="#E0A116" color="#E0A116" />
            <div style={{ fontSize: 22, fontWeight: 800 }}>{profile.stars}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Sao thưởng</div>
          </div>
          <div className="card" style={{ padding: '12px 14px', textAlign: 'center' }}>
            <BookOpen size={20} color="var(--brand-jade)" />
            <div style={{ fontSize: 22, fontWeight: 800 }}>{lessonsStudied}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Bài đã học</div>
          </div>
          <div className="card" style={{ padding: '12px 14px', textAlign: 'center' }}>
            <Flame size={20} color="var(--brand-primary)" />
            <div style={{ fontSize: 22, fontWeight: 800 }}>{profile.streakDays}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Ngày liên tiếp</div>
          </div>
        </div>
      </section>

      {/* 12 Badges */}
      <section className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={20} color="var(--brand-gold)" /> Bộ Sưu Tập 12 Huy Hiệu Tiếng Việt
          </h2>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--brand-jade)' }}>
            Đã mở khoá: {unlockedSet.size} / {BADGE_DEFS.length}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 12 }}>
          {BADGE_DEFS.map((b) => {
            const unlocked = unlockedSet.has(b.id);
            return (
              <div
                key={b.id}
                style={{
                  padding: 14,
                  borderRadius: 16,
                  border: `1.5px solid ${unlocked ? b.accent : 'var(--border-soft)'}`,
                  background: unlocked ? 'var(--bg-paper)' : '#f8f5f0',
                  opacity: unlocked ? 1 : 0.64,
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: unlocked ? b.accent : '#d8cfc4',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {unlocked ? <Award size={20} /> : <Lock size={17} />}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14.5 }}>{b.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>{b.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
