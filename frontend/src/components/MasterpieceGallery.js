import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { LuPlay, LuX, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { resolveMediaUrl, getYouTubeId, getVideoPosterUrl } from '../utils/media';
import { DEFAULT_MASTER_PAGE } from '../utils/masterPageDefaults';
import InlineEditableText from './InlineEditableText';
import './MasterpieceGallery.css';

const MasterpieceGallery = ({ content, isEditable = false, onFieldChange }) => {
  const signatureTitle = content?.signatureTitle ?? DEFAULT_MASTER_PAGE.signatureTitle;
  const signatureSubtitle = content?.signatureSubtitle ?? DEFAULT_MASTER_PAGE.signatureSubtitle;
  const [displayItems, setDisplayItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [loadedVideos, setLoadedVideos] = useState({});
  const [failedVideos, setFailedVideos] = useState({});

  const ringRef = useRef(null);
  const rotationRef = useRef(0);
  const transitionTimeoutRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startRot: 0, moved: false });

  const applyRotation = useCallback((deg, withTransition = false) => {
    if (!ringRef.current) return;
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = null;
    }
    if (withTransition) {
      ringRef.current.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)';
      transitionTimeoutRef.current = setTimeout(() => {
        if (ringRef.current) ringRef.current.style.transition = '';
        transitionTimeoutRef.current = null;
      }, 620);
    } else {
      ringRef.current.style.transition = '';
    }
    rotationRef.current = deg;
    ringRef.current.style.transform = `rotateY(${deg}deg)`;
  }, []);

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

  // Smooth auto-rotation via requestAnimationFrame (pauses only when dragging or modal is open)
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    const degPerMs = 360 / 40000; // Matches 40s per full revolution

    const tick = (now) => {
      const dt = now - lastTime;
      lastTime = now;

      if (
        ringRef.current &&
        selectedIndex === null &&
        !dragStateRef.current.active &&
        !transitionTimeoutRef.current
      ) {
        rotationRef.current = (rotationRef.current + dt * degPerMs) % 360000;
        ringRef.current.style.transform = `rotateY(${rotationRef.current}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [selectedIndex]);

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
    };
  }, []);

  const rotateRingByStep = (direction) => {
    if (!ringRef.current || displayItems.length === 0) return;
    const step = 360 / displayItems.length;
    applyRotation(rotationRef.current + direction * step, true);
  };

  // Global mouse & touch move/end listeners so dragging works smoothly even outside the viewport
  useEffect(() => {
    const handleMove = (clientX) => {
      if (!dragStateRef.current.active) return;
      const dx = clientX - dragStateRef.current.startX;
      if (Math.abs(dx) > 6) dragStateRef.current.moved = true;
      applyRotation(dragStateRef.current.startRot + dx * 0.45, false);
    };

    const onMouseMove = (e) => handleMove(e.clientX);
    const onTouchMove = (e) => {
      if (!dragStateRef.current.active || !e.touches[0]) return;
      handleMove(e.touches[0].clientX);
    };

    const stopDrag = () => {
      dragStateRef.current.active = false;
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', stopDrag);
    window.addEventListener('touchcancel', stopDrag);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', stopDrag);
      window.removeEventListener('touchcancel', stopDrag);
    };
  }, [applyRotation]);

  const handleMouseDown = (e) => {
    if (e.button !== 0 || e.target.closest('.ring-nav-btn')) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startRot: rotationRef.current,
      moved: false,
    };
  };

  const handleTouchStart = (e) => {
    if (e.target.closest('.ring-nav-btn') || !e.touches[0]) return;
    dragStateRef.current = {
      active: true,
      startX: e.touches[0].clientX,
      startRot: rotationRef.current,
      moved: false,
    };
  };

  const handleCardClick = (index) => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }

    // If clicked card is not facing the front, rotate the ring to bring it to the front
    if (displayItems.length > 1) {
      const cardBaseAngle = index * (360 / displayItems.length);
      const currentEffective = ((rotationRef.current + cardBaseAngle) % 360 + 360) % 360;
      const distFromFront = currentEffective > 180 ? currentEffective - 360 : currentEffective;

      if (Math.abs(distFromFront) > 25) {
        applyRotation(rotationRef.current - distFromFront, true);
        return;
      }
    }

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
        <InlineEditableText
          as="h2"
          className="masterpiece-title"
          value={signatureTitle}
          isEditable={isEditable}
          onChange={(val) => onFieldChange && onFieldChange('signatureTitle', val)}
        />
        
        <div
          className="gallery-viewport"
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onDragStart={(e) => e.preventDefault()}
        >
          {displayItems.length > 1 && (
            <>
              <button
                type="button"
                className="ring-nav-btn ring-nav-prev"
                onClick={(e) => {
                  e.stopPropagation();
                  rotateRingByStep(1);
                }}
                aria-label="Rotate gallery left"
              >
                <LuChevronLeft size={24} />
              </button>
              <button
                type="button"
                className="ring-nav-btn ring-nav-next"
                onClick={(e) => {
                  e.stopPropagation();
                  rotateRingByStep(-1);
                }}
                aria-label="Rotate gallery right"
              >
                <LuChevronRight size={24} />
              </button>
            </>
          )}

          <div ref={ringRef} className={`gallery-ring ${selectedItem ? 'is-paused' : ''}`}>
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
        
        <InlineEditableText
          as="p"
          className="masterpiece-subtitle text-reveal"
          value={signatureSubtitle}
          isEditable={isEditable}
          multiline
          onChange={(val) => onFieldChange && onFieldChange('signatureSubtitle', val)}
        />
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
