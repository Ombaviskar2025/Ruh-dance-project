import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { LuPlay, LuX, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { resolveMediaUrl, getYouTubeId, getVideoPosterUrl } from '../utils/media';
import './MasterpieceGallery.css';

const MasterpieceGallery = () => {
  const [displayItems, setDisplayItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [loadedVideos, setLoadedVideos] = useState({});
  const [failedVideos, setFailedVideos] = useState({});

  // Fallback images in case the database is empty or API fails
  const fallbackItems = [
    { title: "Divine Expression", description: "Classical Bharatanatyam mudras", image: "https://images.unsplash.com/photo-1542614471-001ccf2bb6e1?q=80&w=800&auto=format&fit=crop" },
    { title: "Cultural Heritage", description: "Preserving traditions in motion", image: "https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?q=80&w=800&auto=format&fit=crop" },
    { title: "Artistic Elegance", description: "The beautiful art of storytelling through dance", image: "https://images.unsplash.com/photo-1533147670608-2a2f9775d3a4?q=80&w=800&auto=format&fit=crop" },
  ];

  useEffect(() => {
    const fetchSignatures = async () => {
      try {
        const response = await axios.get('https://ruh-dance-project.onrender.com/api/signatures');
        const fetchedData = response.data.data || response.data;
        
        if (Array.isArray(fetchedData) && fetchedData.length > 0) {
          setDisplayItems(fetchedData);
        } else {
          setDisplayItems(fallbackItems);
        }
      } catch (error) {
        console.error('Failed to fetch signatures:', error);
        setDisplayItems(fallbackItems);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSignatures();
  }, []);

  const selectedItem = selectedIndex !== null ? displayItems[selectedIndex] : null;

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrev = useCallback((e) => {
    if (e) e.stopPropagation();
    if (displayItems.length === 0) return;
    setSelectedIndex((prev) => (prev === null ? 0 : (prev - 1 + displayItems.length) % displayItems.length));
  }, [displayItems.length]);

  const showNext = useCallback((e) => {
    if (e) e.stopPropagation();
    if (displayItems.length === 0) return;
    setSelectedIndex((prev) => (prev === null ? 0 : (prev + 1) % displayItems.length));
  }, [displayItems.length]);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, closeLightbox, showPrev, showNext]);

  const handleCardClick = (index) => {
    setSelectedIndex(index);
  };

  const handleVideoLoaded = (key) => {
    setLoadedVideos((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    setFailedVideos((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
  };

  const handleVideoError = (key) => {
    setLoadedVideos((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
    setFailedVideos((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  return (
    <div className="masterpiece-wrapper">
      <div className="ambient-orb orb-1"></div>
      <div className="ambient-orb orb-2"></div>
      
      <div className="masterpiece-section">
        <h2 className="masterpiece-title">Signature Performances</h2>
        
        <div className="gallery-viewport">
          <div className={`gallery-ring ${selectedItem ? 'is-paused' : ''}`}>
            {displayItems.map((sig, index) => {
              const cardKey = sig._id || index;
              const ytId = sig.videoUrl ? getYouTubeId(sig.videoUrl) : null;
              const posterUrl = sig.videoUrl ? getVideoPosterUrl(sig.videoUrl, sig.image) : resolveMediaUrl(sig.image);
              const isVideoReady = !!loadedVideos[cardKey];
              const isVideoFailed = !!failedVideos[cardKey];

              return (
                <div 
                  key={cardKey} 
                  className={`gallery-card ${sig.videoUrl ? 'has-video' : ''}`}
                  style={{ '--index': index, '--count': displayItems.length }}
                  onClick={() => handleCardClick(index)}
                >
                  <div className="card-content">
                    {sig.videoUrl ? (
                      <>
                        {/* Instant poster/thumbnail layer so card is never a black box */}
                        {posterUrl ? (
                          <img
                            src={posterUrl}
                            alt={sig.title}
                            className="card-poster-fallback"
                          />
                        ) : (
                          <div className="placeholder-image">
                            <LuPlay size={42} style={{ color: 'var(--brand-pink)', opacity: 0.85 }} />
                            <span>{sig.title}</span>
                          </div>
                        )}

                        {!ytId && !isVideoFailed && (
                          <video 
                            src={resolveMediaUrl(sig.videoUrl)}
                            poster={posterUrl || undefined}
                            autoPlay 
                            loop 
                            muted 
                            playsInline
                            preload="auto"
                            onLoadedData={() => handleVideoLoaded(cardKey)}
                            onCanPlay={() => handleVideoLoaded(cardKey)}
                            onPlaying={() => handleVideoLoaded(cardKey)}
                            onError={() => handleVideoError(cardKey)}
                            className={`card-video-layer ${isVideoReady ? 'is-ready' : ''}`}
                          />
                        )}

                        <div className="card-play-badge" aria-hidden="true">
                          <LuPlay size={16} />
                        </div>
                      </>
                    ) : sig.image ? (
                      <img 
                        src={resolveMediaUrl(sig.image)} 
                        alt={sig.title} 
                        loading="lazy"
                      />
                    ) : (
                      <div className="placeholder-image">
                         <LuPlay size={50} style={{ color: 'white', opacity: 0.5 }} />
                      </div>
                    )}
                    <div className="card-info-overlay">
                      <h4>{sig.title}</h4>
                      <p>{sig.description}</p>
                      <span className="video-hint">
                        {sig.videoUrl ? 'Click to watch video →' : 'Click to view photo →'}
                      </span>
                    </div>
                  </div>
                  <div className="card-reflection"></div>
                </div>
              );
            })}
          </div>
        </div>
        
        <p className="masterpiece-subtitle text-reveal">
          A glimpse into our breathtaking choreography and award-winning productions.
        </p>
      </div>

      {/* In-Page Media Lightbox Modal */}
      {selectedItem && (
        <div
          className="masterpiece-lightbox-overlay"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="masterpiece-lightbox-close"
            onClick={closeLightbox}
            aria-label="Close"
          >
            <LuX size={24} />
          </button>

          {displayItems.length > 1 && (
            <>
              <button
                type="button"
                className="masterpiece-lightbox-nav prev"
                onClick={showPrev}
                aria-label="Previous"
              >
                <LuChevronLeft size={28} />
              </button>
              <button
                type="button"
                className="masterpiece-lightbox-nav next"
                onClick={showNext}
                aria-label="Next"
              >
                <LuChevronRight size={28} />
              </button>
            </>
          )}

          <div
            className="masterpiece-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="masterpiece-lightbox-media">
              {selectedItem.videoUrl ? (
                getYouTubeId(selectedItem.videoUrl) ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${getYouTubeId(selectedItem.videoUrl)}?autoplay=1&rel=0`}
                    title={selectedItem.title}
                    frameBorder="0"
                    allow="autoplay; encrypted-media; fullscreen"
                    allowFullScreen
                    className="masterpiece-lightbox-iframe"
                  />
                ) : (
                  <video
                    key={selectedItem._id || selectedIndex}
                    src={resolveMediaUrl(selectedItem.videoUrl)}
                    poster={getVideoPosterUrl(selectedItem.videoUrl, selectedItem.image) || undefined}
                    controls
                    autoPlay
                    playsInline
                    className="masterpiece-lightbox-video"
                  />
                )
              ) : (
                <img
                  src={resolveMediaUrl(selectedItem.image)}
                  alt={selectedItem.title}
                  className="masterpiece-lightbox-img"
                />
              )}
            </div>

            {(selectedItem.title || selectedItem.description) && (
              <div className="masterpiece-lightbox-caption">
                {selectedItem.title && <h3>{selectedItem.title}</h3>}
                {selectedItem.description && <p>{selectedItem.description}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterpieceGallery;
