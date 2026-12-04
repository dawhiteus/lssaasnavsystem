import React from 'react';

interface PageShellProps {
  title: string;
  breadcrumb: string[];
  children?: React.ReactNode;
}

export function PageShell({ title, breadcrumb, children }: PageShellProps) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--surface-page)', fontFamily: 'Inter, sans-serif' }}>
      {/* Page header (LS Design System v4.1, as PageHeader light) */}
      <header style={{ background: '#ffffff', borderBottom: '1px solid #e5e7eb', marginBottom: 8 }}>
        <div style={{ padding: '24px 32px' }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', color: '#005b94', marginBottom: 4 }}>
            {breadcrumb[0]}
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#002238', letterSpacing: '-0.02em', lineHeight: 1.2, margin: 0 }}>
            {title}
          </h1>
        </div>
      </header>

      {/* Content area */}
      <div style={{ padding: '16px 32px 32px' }}>
        {children ?? (
          <div
            className="rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: 'var(--surface-card)',
              border: '1px solid var(--border)',
              minHeight: 320,
            }}
          >
            <p style={{ fontSize: 14, color: 'var(--text-disabled)' }}>
              {title} — coming soon
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
