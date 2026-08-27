'use client';

interface TopBarProps {
  breadcrumb?: string;
}

export default function TopBar({ breadcrumb = 'Exams' }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <span>←</span>
        <span>📄</span>
        <span className="topbar-breadcrumb">{breadcrumb}</span>
      </div>
      <div className="topbar-right">
        <button className="topbar-icon-btn" aria-label="Help">?</button>
        <button className="topbar-icon-btn notification" aria-label="Notifications">🔔</button>
        <button className="topbar-icon-btn" aria-label="Add">+</button>
        <div className="topbar-user">
          <div className="topbar-avatar">MR</div>
          <span className="topbar-username">Madhur Rastogi</span>
          <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>▼</span>
        </div>
      </div>
    </header>
  );
}
