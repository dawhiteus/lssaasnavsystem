import React from 'react';

interface PageShellProps {
  title: string;
  breadcrumb: string[];
  children?: React.ReactNode;
}

export function PageShell({ title, breadcrumb, children }: PageShellProps) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--surface-page)', fontFamily: 'Inter, sans-serif' }}>
      {/* Page header (LS Design System v4: light, breadcrumb above the title) */}
      <div style={{ padding: '32px 32px 8px' }}>
        <div className="flex items-center gap-1.5" style={{ marginBottom: 6 }}>
          {breadcrumb.slice(0, -1).map((crumb, i) => (
            <React.Fragment key={crumb}>
              {i > 0 && <span style={{ fontSize: 13, color: '#d1d5db' }}>/</span>}
              <span style={{ fontSize: 13, color: '#6b7280' }}>{crumb}</span>
            </React.Fragment>
          ))}
        </div>
        <h1 style={{ fontSize: 30, fontWeight: 700, color: '#002238', letterSpacing: '-0.02em', lineHeight: 1.15, margin: 0 }}>
          {title}
        </h1>
      </div>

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
