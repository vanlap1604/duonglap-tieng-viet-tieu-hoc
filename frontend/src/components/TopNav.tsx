import {
  Award,
  BookOpen,
  FileText,
  Flame,
  Maximize2,
  Minimize2,
  Minus,
  PenTool,
  ShieldCheck,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { DesktopCapabilities } from '../engine/storage';
import type { ActiveTab, StudentProfile } from '../types/vietnamese';
import { MascotAvatar } from './Avatars';

interface TopNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  profile: StudentProfile;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenProfiles: () => void;
  desktopCaps: DesktopCapabilities;
  isMaximized: boolean;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onCloseWindow: () => void;
}

export function TopNav({
  activeTab,
  onSelectTab,
  profile,
  soundEnabled,
  onToggleSound,
  onOpenProfiles,
  desktopCaps,
  isMaximized,
  onMinimize,
  onToggleMaximize,
  onCloseWindow,
}: TopNavProps) {
  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Sách Giáo Khoa', icon: <BookOpen size={16} /> },
    { id: 'writing', label: 'Tập Viết & Làm Văn', icon: <PenTool size={16} /> },
    { id: 'worksheet', label: 'In Phiếu A4', icon: <FileText size={16} /> },
    { id: 'rewards', label: 'Thành Tích', icon: <Award size={16} /> },
    { id: 'parent', label: 'Phụ Huynh', icon: <ShieldCheck size={16} /> },
  ];

  return (
    <header className="top-nav no-print">
      <div className="top-nav-inner">
        <button type="button" className="brand-btn" onClick={() => onSelectTab('home')} id="nav-brand-home">
          <img src="/app-icon.png" alt="DuongLap Tiếng Việt" className="brand-logo" />
          <div>
            <div className="brand-title">DuongLap Tiếng Việt</div>
            <div className="brand-subtitle">SGK Kết Nối Tri Thức 2026–2027</div>
          </div>
        </button>

        <nav className="nav-links" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const isCurrent =
              activeTab === item.id || (item.id === 'home' && (activeTab === 'lesson' || activeTab === 'practice'));
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                type="button"
                className={`nav-tab ${isCurrent ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="nav-right">
          <div className="stat-pill" title="Tổng số sao thưởng">
            <Star size={14} fill="#D4920B" color="#D4920B" />
            <span>{profile.stars}</span>
          </div>
          <div
            className="stat-pill"
            style={{ background: '#FDEEE9', color: '#A93B24' }}
            title="Chuỗi ngày học liên tiếp"
          >
            <Flame size={14} />
            <span>{profile.streakDays} ngày</span>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSound}
            title={soundEnabled ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}
            aria-label="Bật tắt âm thanh"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button type="button" className="profile-chip" onClick={onOpenProfiles} id="nav-profile-btn">
            <MascotAvatar avatar={profile.avatar} size={26} />
            <span>{profile.name}</span>
          </button>

          {desktopCaps.hasWindowControls && (
            <div className="win-controls">
              <button type="button" className="win-btn" onClick={onMinimize} title="Thu nhỏ cửa sổ">
                <Minus size={14} />
              </button>
              <button
                type="button"
                className="win-btn"
                onClick={onToggleMaximize}
                title={isMaximized ? 'Khôi phục kích thước' : 'Phóng to toàn màn hình'}
              >
                {isMaximized ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
              <button type="button" className="win-btn close" onClick={onCloseWindow} title="Đóng ứng dụng">
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
