import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './Gallery.css';
import { resolveMediaUrl } from '../utils/media';

const CATEGORY_ORDER = [
  'Sangeet',
  'Regular Classes',
  'Competition Diaries',
  'Corporate Events',
  'Practice/Rehearsal Diaries',
];

const Gallery = () => {
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const handleMediaClick = (item) => {
    if (item.type === 'video' && item.mediaUrl) {
      window.open(item.mediaUrl, '_blank');
    }
  };

  const groupedSections = useMemo(() => {
    const groups = new Map();
    galleryItems.forEach((item) => {
      const cat = (item.category && item.category.trim()) || 'Uncategorized';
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
                          src={resolveMediaUrl(item.mediaUrl)} 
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
    </div>
  );
};

export default Gallery;
