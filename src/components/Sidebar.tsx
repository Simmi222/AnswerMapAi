'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { label: 'Home', href: '/', icon: (
    <svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.5L1 7h2v7h4v-4h2v4h4V7h2L8 1.5z"/></svg>
  )},
  { label: 'My Classroom', href: '#', icon: (
    <svg viewBox="0 0 16 16" fill="currentColor"><path d="M1 2a1 1 0 011-1h12a1 1 0 011 1v10a1 1 0 01-1 1H2a1 1 0 01-1-1V2zm1 0v10h12V2H2zm1 2h10v1H3V4zm0 3h10v1H3V7zm0 3h6v1H3v-1z"/></svg>
  )},
  { label: 'Assignments', href: '#', icon: (
    <svg viewBox="0 0 16 16" fill="currentColor"><path d="M4 1h8a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V2a1 1 0 011-1zm0 1v12h8V2H4zm1 2h6v1H5V4zm0 3h6v1H5V7zm0 3h4v1H5v-1z"/></svg>
  )},
  { label: 'Exams', href: '/', icon: (
    <svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 2h10a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1zm0 1v10h10V3H3zm1.5 2h7v1h-7V5zm0 3h7v1h-7V8zm0 3h4v1h-4v-1z"/></svg>
  ), active: true},
  { label: 'My Library', href: '#', icon: (
    <svg viewBox="0 0 16 16" fill="currentColor"><path d="M1 2.5A2.5 2.5 0 013.5 0h9A2.5 2.5 0 0115 2.5v11A2.5 2.5 0 0112.5 16h-9A2.5 2.5 0 011 13.5V2.5zm2.5-1A1.5 1.5 0 002 2.5v11A1.5 1.5 0 003.5 15h9A1.5 1.5 0 0014 13.5V2.5A1.5 1.5 0 0012.5 1h-9zm1 3h7v1h-7V4zm0 3h7v1h-7V7zm0 3h4v1h-4v-1z"/></svg>
  )},
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="sidebar" aria-label="Main navigation">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">V</div>
        <span className="sidebar-logo-text">VedaAI</span>
      </div>

      {/* AI Toolkit Button */}
      <button className="sidebar-toolkit-btn">
        <span className="sparkle">✦</span>
        AI Teacher's Toolkit
      </button>

      {/* Navigation */}
      <div className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`sidebar-nav-item ${(pathname === item.href || item.active) ? 'active' : ''}`}
            aria-current={item.active ? 'page' : undefined}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-settings">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 4a4 4 0 100 8A4 4 0 008 4zm-5 4a5 5 0 1110 0A5 5 0 013 8z"/>
            <path d="M8 1a1 1 0 011 1v1a5.01 5.01 0 012.46 1.04l.71-.71a1 1 0 111.41 1.41l-.71.71A5.01 5.01 0 0114 7h1a1 1 0 010 2h-1a5.01 5.01 0 01-1.04 2.46l.71.71a1 1 0 11-1.41 1.41l-.71-.71A5.01 5.01 0 019 14v1a1 1 0 01-2 0v-1a5.01 5.01 0 01-2.46-1.04l-.71.71a1 1 0 11-1.41-1.41l.71-.71A5.01 5.01 0 012 9H1a1 1 0 010-2h1a5.01 5.01 0 011.04-2.46l-.71-.71a1 1 0 111.41-1.41l.71.71A5.01 5.01 0 017 3V2a1 1 0 011-1z"/>
          </svg>
          Settings
        </div>
        <div className="sidebar-school">
          <div className="sidebar-school-avatar">D</div>
          <div className="sidebar-school-info">
            <div className="sidebar-school-name">Delhi Public School</div>
            <div className="sidebar-school-sub">Bokaro Steel City</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
