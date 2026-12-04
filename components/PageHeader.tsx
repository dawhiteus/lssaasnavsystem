import React from 'react';

interface PageHeaderProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onAIAssistantOpen?: () => void;
  isAIDrawerOpen?: boolean;
  hideAIButton?: boolean;
  children?: React.ReactNode;
  /** 'light' is the LS Design System v4 header (no band, breadcrumb above the title). */
  variant?: 'brand' | 'light';
  /** Breadcrumb shown above the title in the light variant, e.g. ['Workplace Manager']. */
  breadcrumb?: string[];
  /** Content width of the light variant, to line up with the page body. */
  maxWidth?: number;
}

export function PageHeader({
  icon,
  title,
  subtitle,
  children,
  variant = 'brand',
  breadcrumb,
  maxWidth = 1440,
}: PageHeaderProps) {
  if (variant === 'light') {
    return (
      <div style={{ padding: '32px 32px 8px', maxWidth, margin: '0 auto', boxSizing: 'border-box', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
          <div>
            {breadcrumb && breadcrumb.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', marginBottom: 6 }}>
                {breadcrumb.map((c, i) => (
                  <React.Fragment key={c}>
                    {i > 0 && <span style={{ color: '#d1d5db' }}>/</span>}
                    <span>{c}</span>
                  </React.Fragment>
                ))}
              </div>
            )}
            <h1 style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.15, color: '#002238', margin: 0 }}>
              {title}
            </h1>
            <p style={{ fontSize: 15, color: '#6b7280', marginTop: 6 }}>{subtitle}</p>
          </div>
          {children && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{children}</div>}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #004A7C 0%, #005B94 60%, #0071B8 100%)',
        padding: '28px 32px 32px',
        color: '#FFFFFF',
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              {icon}
              <h1 style={{
                fontSize: '28px',
                fontWeight: 700,
                letterSpacing: '-0.3px',
                fontFamily: 'Inter, sans-serif',
                color: '#FFFFFF',
              }}>
                {title}
              </h1>
            </div>
            <p style={{
              fontSize: '14px',
              fontWeight: 400,
              fontFamily: 'Inter, sans-serif',
              color: 'rgba(255, 255, 255, 0.75)',
            }}>
              {subtitle}
            </p>
          </div>
          {children && (
            <div className="flex items-center gap-3">
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
