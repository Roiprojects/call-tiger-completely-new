import React from 'react';
import { useApp } from '../context/AppContext';

export default function MobileBottomBar({ onOpenCollaborate }) {
  const { currentView, navigateTo, goHome } = useApp();

  const isExploreActive = currentView === 'all-areas' || currentView === 'premium-areas';
  const isHotActive = currentView === 'hot-commercial' || currentView === 'hot-residential';
  const isLandActive = currentView === 'land';

  return (
    <nav className="mobile-bottom-dock" aria-label="Mobile Navigation Dock">
      {/* 1. Home */}
      <button
        type="button"
        className={`dock-item ${currentView === 'home' ? 'active' : ''}`}
        onClick={goHome}
      >
        <span className="dock-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </span>
        <span className="dock-label">Home</span>
      </button>

      {/* 2. Explore */}
      <button
        type="button"
        className={`dock-item ${isExploreActive ? 'active' : ''}`}
        onClick={() => navigateTo('all-areas')}
      >
        <span className="dock-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
          </svg>
        </span>
        <span className="dock-label">Explore</span>
      </button>

      {/* 3. Hot */}
      <button
        type="button"
        className={`dock-item ${isHotActive ? 'active' : ''}`}
        onClick={() => navigateTo('hot-commercial')}
      >
        <span className="dock-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
          </svg>
        </span>
        <span className="dock-label">Hot</span>
      </button>

      {/* 4. Land */}
      <button
        type="button"
        className={`dock-item ${isLandActive ? 'active' : ''}`}
        onClick={() => navigateTo('land')}
      >
        <span className="dock-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5" />
            <path d="M5 19c0-3.5 3.5-7 7-7s7 3.5 7 7" />
            <path d="M7 10c0-2.5 2.5-5 5-5s5 2.5 5 5" />
          </svg>
        </span>
        <span className="dock-label">Land</span>
      </button>

      {/* 5. More */}
      <button
        type="button"
        className="dock-item"
        onClick={onOpenCollaborate}
      >
        <span className="dock-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </span>
        <span className="dock-label">More</span>
      </button>
    </nav>
  );
}
