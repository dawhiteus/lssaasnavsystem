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
    /* LS Design System v4.1 page header.
       A white band with a hairline bottom edge frames the page title and joins the white sidebar,
       so the title zone reads as structure rather than text floating on the grey canvas.
       Left: tinted product icon tile, product eyebrow (brand blue), title, subtitle.
       Right: page-level actions (filters, export, primary action), centred on the title block. */
    const [product, ...trail] = breadcrumb ?? [];
    return (
      <header style={{ background: '#ffffff', borderBottom: '1px solid #e5e7eb', marginBottom: 8, fontFamily: 'Inter, sans-serif' }}>
        <div style={{ maxWidth, margin: '0 auto', padding: '24px 32px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
            <div className="ls-page-icon" aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 14, background: '#e6f1f8', border: '1px solid #cce3f1', color: '#004d7d', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              {icon}
            </div>
            <div style={{ minWidth: 0 }}>
              {product && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 4 }}>
                  <span style={{ color: '#005b94' }}>{product}</span>
                  {trail.map(c => (
                    <React.Fragment key={c}>
                      <span style={{ color: '#d1d5db' }}>/</span>
                      <span style={{ color: '#6b7280' }}>{c}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}
              <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2, color: '#002238', margin: 0 }}>
                {title}
              </h1>
              <p style={{ fontSize: 14, lineHeight: 1.5, color: '#6b7280', margin: '4px 0 0', maxWidth: 640 }}>{subtitle}</p>
            </div>
          </div>
          {children && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{children}</div>}
        </div>
      </header>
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
