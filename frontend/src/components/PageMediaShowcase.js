import React from 'react';
import { resolveMediaUrl } from '../utils/media';

const PageMediaShowcase = ({ media = [], title = 'Photos & Videos' }) => {
  const items = Array.isArray(media) ? media.filter((m) => m && m.url) : [];
  if (items.length === 0) return null;

  return (
    <section style={{ marginTop: '60px', maxWidth: '1150px', marginLeft: 'auto', marginRight: 'auto' }}>
      {title && (
        <h2
          style={{
            textAlign: 'center',
            color: 'var(--typo-h2, var(--typo-h1-fallback, var(--brand-pink)))',
            fontFamily: "var(--font-display, 'Playfair Display', serif)",
            fontSize: '2.2rem',
            marginBottom: '28px'
          }}
        >
          {title}
        </h2>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px'
        }}
      >
        {items.map((item, idx) => (
          <div
            key={`${item.url}-${idx}`}
            className="glass-hero-panel"
            style={{
              padding: 0,
              overflow: 'hidden',
              borderRadius: '18px',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ width: '100%', height: '260px', background: 'rgba(0,0,0,0.25)', overflow: 'hidden' }}>
              {item.mediaType === 'video' ? (
                <video
                  src={resolveMediaUrl(item.url)}
                  controls
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <img
                  src={resolveMediaUrl(item.url)}
                  alt={item.caption || 'RUH Gallery'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              )}
            </div>
            {item.caption && (
              <div style={{ padding: '14px 18px', textAlign: 'center' }}>
                <p
                  style={{
                    margin: 0,
                    color: 'var(--typo-body, var(--light-gray))',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.95rem'
                  }}
                >
                  {item.caption}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default PageMediaShowcase;
