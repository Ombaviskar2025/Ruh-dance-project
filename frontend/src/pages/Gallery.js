import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { LuX, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import './Gallery.css';
import { resolveMediaUrl, getVideoPosterUrl, getVideoPreviewSrc } from '../utils/media';

const CATEGORY_ORDER = [
  'Dance Videos',
  'Regular Classes',
  'Comp Diaries',
  'Sangeet and Events',
  'Practice/Rehearsal Diaries',
];

const CATEGORY_ALIASES = {
  'Competition Diaries': 'Comp Diaries',
  'Sangeet': 'Sangeet and Events',
  'Corporate Events': 'Sangeet and Events',
};

const Gallery = () => {
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res = await axios.get('https://ruh-dance-project.onrender.com/api/gallery');
        if (res.data.success) {
          setGalleryItems(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch gallery", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const groupedSections = useMemo(() => {
    const groups = new Map();
    galleryItems.forEach((item) => {
      const rawCat = (item.category && item.category.trim()) || 'Uncategorized';
      const cat = CATEGORY_ALIASES[rawCat] || rawCat;
      if (!groups.has(cat)) {
        groups.set(cat, []);
      }
      groups.get(cat).push(item);
    });

    const ordered = [];
    CATEGORY_ORDER.forEach((cat) => {
      if (groups.has(cat)) {
        ordered.push({ category: cat, items: groups.get(cat) });
        groups.delete(cat);
      }
    });

    const uncategorized = groups.get('Uncategorized');
    groups.delete('Uncategorized');

    Array.from(groups.keys())
      .sort((a, b) => a.localeCompare(b))
      .forEach((cat) => {
        ordered.push({ category: cat, items: groups.get(cat) });
      });

    if (uncategorized) {
      ordered.push({ category: 'Uncategorized', items: uncategorized });
    }

    return ordered;
  }, [galleryItems]);

  const orderedItems = useMemo(
    () => groupedSections.flatMap((section) => section.items),
    [groupedSections]
  );

  const selectedItem = selectedIndex !== null ? orderedItems[selectedIndex] : null;

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrev = useCallback((e) => {
    if (e) e.stopPropagation();
    if (orderedItems.length === 0) return;
    setSelectedIndex((prev) => (prev === null ? 0 : (prev - 1 + orderedItems.length) % orderedItems.length));
  }, [orderedItems.length]);

  const showNext = useCallback((e) => {
    if (e) e.stopPropagation();
    if (orderedItems.length === 0) return;
    setSelectedIndex((prev) => (prev === null ? 0 : (prev + 1) % orderedItems.length));
  }, [orderedItems.length]);

  const handleMediaClick = (item) => {
    const idx = orderedItems.findIndex((i) => i._id === item._id);
    setSelectedIndex(idx >= 0 ? idx : 0);
  };

  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, closeLightbox, showPrev, showNext]);

  return (
    <div className="gallery-page-container">
      {/* Ambient Backgrounds */}
      <div className="ambient-orb orb-1"></div>
      <div className="ambient-orb orb-2"></div>
      
      <header className="gallery-header text-reveal">
        <h1 className="gallery-title">Our Gallery</h1>
        <p className="gallery-subtitle">A collection of memories, performances, and art.</p>
      </header>

      {loading ? (
        <div className="loading-spinner" style={{ color: 'white', textAlign: 'center', marginTop: '50px' }}>Loading...</div>
      ) : groupedSections.length > 0 ? (
        <div className="gallery-sections-wrapper">
          {groupedSections.map(({ category, items }) => (
            <section key={category} className="gallery-category-section">
              <div className="gallery-category-header">
                <h2 className="gallery-category-title">{category}</h2>
                <span className="gallery-category-divider" />
              </div>
              <div className="gallery-grid">
                {items.map((item) => (
                  <div 
                    key={item._id} 
                    className={`gallery-card-ui ${item.type === 'video' ? 'video-card' : ''}`}
                    onClick={() => handleMediaClick(item)}
                  >
                    <div className="media-wrapper">
                      {item.type === 'video' ? (
                        <video 
                          src={getVideoPreviewSrc(item.mediaUrl)} 
                          poster={getVideoPosterUrl(item.mediaUrl) || undefined}
                          loop 
                          muted 
                          playsInline 
                          preload="metadata"
                          onMouseEnter={(e) => e.target.play().catch(() => {})}
                          onMouseLeave={(e) => e.target.pause()}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        />
                      ) : (
                        <img src={resolveMediaUrl(item.mediaUrl)} alt={item.title} loading="lazy" />
                      )}
                      
                      <div className="overlay-content">
                        <h3>{item.title}</h3>
                        {item.description && <p>{item.description}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="gallery-grid">
          <div className="no-items-message">
            <p>No gallery items found. Admin can add them in the Dashboard.</p>
          </div>
        </div>
      )}

      {selectedItem && (
        <div
          className="gallery-lightbox-backdrop"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title || 'Gallery media preview'}
        >
          <div className="gallery-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="gallery-lightbox-close"
              onClick={closeLightbox}
              aria-label="Close preview"
              title="Close"
            >
              <LuX size={22} />
            </button>

            {orderedItems.length > 1 && (
              <button
                type="button"
                className="gallery-lightbox-nav gallery-lightbox-prev"
                onClick={showPrev}
                aria-label="Previous media"
                title="Previous"
              >
                <LuChevronLeft size={28} />
              </button>
            )}

            <div className="gallery-lightbox-media-box">
              {selectedItem.type === 'video' ? (
                <video
                  key={selectedItem._id}
                  src={resolveMediaUrl(selectedItem.mediaUrl)}
                  controls
                  autoPlay
                  playsInline
                  className="gallery-lightbox-media"
                />
              ) : (
                <img
                  key={selectedItem._id}
                  src={resolveMediaUrl(selectedItem.mediaUrl)}
                  alt={selectedItem.title}
                  className="gallery-lightbox-media"
                />
              )}
            </div>

            {orderedItems.length > 1 && (
              <button
                type="button"
                className="gallery-lightbox-nav gallery-lightbox-next"
                onClick={showNext}
                aria-label="Next media"
                title="Next"
              >
                <LuChevronRight size={28} />
              </button>
            )}

            <div className="gallery-lightbox-footer">
              <div className="gallery-lightbox-meta">
                <h3>{selectedItem.title}</h3>
                {selectedItem.description && <p>{selectedItem.description}</p>}
              </div>
              <div className="gallery-lightbox-actions">
                {orderedItems.length > 1 && (
                  <span className="gallery-lightbox-counter">
                    {selectedIndex + 1} / {orderedItems.length}
                  </span>
                )}
                <button
                  type="button"
                  className="gallery-lightbox-cancel-btn"
                  onClick={closeLightbox}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;
