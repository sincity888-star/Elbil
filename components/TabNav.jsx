'use client';

import React from 'react';
import { Scale, Car, Zap, Navigation } from 'lucide-react';

const TABS = [
  { id: 'overview', label: 'Overblik', icon: Scale },
  { id: 'cars', label: 'Vælg biler', icon: Car },
  { id: 'prices', label: 'Priser & Ladning', icon: Zap },
  { id: 'route', label: 'Ruteberegner', icon: Navigation }
];

export default function TabNav({ activeView, onChangeView }) {
  return (
    <nav className="tab-nav-bar" aria-label="Hovednavigation">
      <div
        className="no-scrollbar"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(110px, 1fr))',
          gap: '6px',
          background: 'var(--bg-inset)',
          padding: '4px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          overflowX: 'auto'
        }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeView(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '9px 10px',
                borderRadius: '9px',
                border: isActive ? '1px solid var(--border-strong)' : '1px solid transparent',
                background: isActive ? 'var(--bg-card)' : 'transparent',
                color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
                fontSize: '0.8rem',
                fontWeight: isActive ? '800' : '600',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: isActive ? '0 2px 8px rgba(0, 0, 0, 0.14)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
