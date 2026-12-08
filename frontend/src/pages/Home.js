import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { LuPause, LuPlay, LuVolumeX, LuVolume2 } from 'react-icons/lu';
import '../App.css';
import MasterpieceGallery from '../components/MasterpieceGallery';
import SoulLanguageSection from '../components/SoulLanguageSection';
import WhatsAppSuccessPopup from '../components/WhatsAppSuccessPopup';
import GurusSection from '../components/GurusSection';
import TestimonialsSection from '../components/TestimonialsSection';
import ComparisonSection from '../components/ComparisonSection';
import FaqSection from '../components/FaqSection';
import { resolveMediaUrl } from '../utils/media';
import {
  getCachedMasterPage,
  cacheMasterPage,
  mergeMasterPage
} from '../utils/masterPageDefaults';
import InlineEditableText from '../components/InlineEditableText';

const Home = ({ previewContent = null, isEditablePreview = false, onPreviewChange = null }) => {
  const [masterPage, setMasterPage] = useState(() =>
    previewContent ? mergeMasterPage(previewContent) : getCachedMasterPage()
  );

  useEffect(() => {
    if (previewContent) {
      setMasterPage(mergeMasterPage(previewContent));
    }
  }, [previewContent]);

  useEffect(() => {
    if (previewContent) return undefined;
    const handleUpdated = (e) => {
      if (e.detail) setMasterPage(mergeMasterPage(e.detail));
    };
    window.addEventListener('ruh-master-page-updated', handleUpdated);
    return () => window.removeEventListener('ruh-master-page-updated', handleUpdated);
  }, [previewContent]);

  const activeContent = previewContent ? mergeMasterPage(previewContent) : masterPage;

  const handleFieldChange = (field, value) => {
    if (onPreviewChange) {
      onPreviewChange({ ...activeContent, [field]: value });
    }
  };

  const handleComparisonFeatureChange = (index, field, value) => {
    if (!onPreviewChange) return;
    const updated = activeContent.comparisonFeatures.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    onPreviewChange({ ...activeContent, comparisonFeatures: updated });
  };

  const handleFaqChange = (index, field, value) => {
    if (!onPreviewChange) return;
    const updated = activeContent.faqs.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    onPreviewChange({ ...activeContent, faqs: updated });
  };

  const handleMarqueeChange = (index, value) => {
    if (!onPreviewChange) return;
    const updated = activeContent.marqueeItems.map((item, idx) =>
      idx === index ? value : item
    );
    onPreviewChange({ ...activeContent, marqueeItems: updated });
  };
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '', phone: '', gender: '', age: '', danceStyle: '', email:'', interest:'', message:''
  });
  const [selectedDanceStyles, setSelectedDanceStyles] = useState([]);
  const [otherDanceStyle, setOtherDanceStyle] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // WhatsApp Success Popup states
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successPopupConfig, setSuccessPopupConfig] = useState({
    title: '', subtitle: '', details: {}, whatsappMessage: ''
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Default fallback video URL (use cached URL immediately if available)
  const defaultVideoUrl = 'https://cdn.pixabay.com/video/2021/08/11/84687-587889617_tiny.mp4';
  const [homeVideoUrl, setHomeVideoUrl] = useState(
    () => localStorage.getItem('ruh_home_video_url') || defaultVideoUrl
  );
  const [videoOrientation, setVideoOrientation] = useState('horizontal');

  const handleLoadedMetadata = (e) => {
    const video = e.target;
    if (video) {
      const isVertical = video.videoHeight > video.videoWidth;
      setVideoOrientation(isVertical ? 'vertical' : 'horizontal');
    }
  };

  const isYouTube = (url) => url && (url.includes('youtube.com') || url.includes('youtu.be'));
  const getYouTubeId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  // 1. Video Control State
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [duration, setDuration] = useState('0:00');

  // 1. Cursor Glow Ref (Direct DOM manipulation to prevent re-renders on mousemove)
  const glowRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (glowRef.current) {
        glowRef.current.style.left = `${e.clientX}px`;
        glowRef.current.style.top = `${e.clientY}px`;
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // 2. Scroll Animation Observer
  const observerRef = useRef(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('scroll-active');
        }
      });
    }, { threshold: 0.15 });

    const hiddenElements = document.querySelectorAll('.scroll-reveal');
    if (previewContent) {
      hiddenElements.forEach((el) => el.classList.add('scroll-active'));
    } else {
      hiddenElements.forEach((el) => observerRef.current.observe(el));
    }

    // Fetch admin-configured background video URL and master page content
    const fetchVideoSettings = async () => {
      try {
        const API_BASE = process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : 'https://ruh-dance-project.onrender.com';
        const res = await axios.get(`${API_BASE}/api/settings`);
        if (res.data.success && res.data.data) {
          if (res.data.data.homeVideoUrl) {
            setHomeVideoUrl(res.data.data.homeVideoUrl);
            localStorage.setItem('ruh_home_video_url', res.data.data.homeVideoUrl);
          }
          if (res.data.data.masterPage && !previewContent) {
            const cached = cacheMasterPage(res.data.data.masterPage);
            setMasterPage(cached);
          }
        }
      } catch (err) {
        console.log('Using default video URL');
      }
    };
    fetchVideoSettings();

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [previewContent]);

  // 4. Video Time Listeners (Re-attached on video URL/key changes)
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const handleTimeUpdate = () => {
        setCurrentTime(formatTime(video.currentTime));
      };
      const handleMetaData = () => {
        setDuration(formatTime(video.duration));
      };
      
      // If metadata is already loaded (e.g. from cache or slow effect run)
      if (video.readyState >= 1) {
        setDuration(formatTime(video.duration));
      }

      video.addEventListener('timeupdate', handleTimeUpdate);
      video.addEventListener('loadedmetadata', handleMetaData);
      video.addEventListener('durationchange', handleMetaData);
      
      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
        video.removeEventListener('loadedmetadata', handleMetaData);
        video.removeEventListener('durationchange', handleMetaData);
      };
    }
  }, [homeVideoUrl]);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Compile dance styles
    let finalDanceStyles = selectedDanceStyles.filter(s => s !== 'Other');
    if (selectedDanceStyles.includes('Other') && otherDanceStyle.trim() !== '') {
      finalDanceStyles.push(otherDanceStyle.trim());
    }

    if (finalDanceStyles.length === 0) {
      alert('Please select at least one dance style.');
      return;
    }

    const danceStyleString = finalDanceStyles.join(', ');
    
    // Save data reference before clearing state
    const dataToSubmit = { 
      ...formData,
      danceStyle: danceStyleString
    };
    
    const inquiryMessage = `Hey Team Ruh 💃✨\nI just submitted an inquiry on your website!\n\nHere are my details:\n- Name: ${formData.fullName}\n- Phone: ${formData.phone}\n- Gender: ${formData.gender}\n- Age: ${formData.age}\n- Preferred Dance Style(s): ${danceStyleString}\n- Interest: ${formData.interest || 'General Dance'}\n- Message: ${formData.message || 'N/A'}\n\nI would love to know more about the classes, batch timings, and registration fees! Please guide me. 💃🔥`;
    
    setSuccessPopupConfig({
      title: 'Inquiry Submitted!',
      subtitle: `Thank you, ${formData.fullName}! Your soul has spoken. Please click below to send your inquiry details directly to us on WhatsApp!`,
      details: {
        'Name': formData.fullName,
        'Phone': formData.phone,
        'Gender': formData.gender,
        'Age': formData.age,
        'Dance Styles': danceStyleString
      },
      whatsappMessage: inquiryMessage
    });
    
    // Process network request in the background
    const API_BASE = process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : 'https://ruh-dance-project.onrender.com';
    axios.post(`${API_BASE}/api/inquiries`, dataToSubmit)
      .catch((err) => {
        console.error('Background submission failed:', err);
      });

    // Clear form and close modal instantly
    setFormData({ fullName: '', phone: '', gender: '', age: '', danceStyle: '' , email: '', interest: '', message: '' });
    setSelectedDanceStyles([]);
    setOtherDanceStyle('');
    setShowModal(false);

    // Automatically open WhatsApp redirect in a new tab
    const cleanPhone = '9822202239';
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(inquiryMessage)}`;
    window.open(waUrl, '_blank');

    // Show premium success popup
    setShowSuccessPopup(true);
  };

  return (
    <div className="home-content-wrapper">
      {/* 3. Cursor Glow Element - Ref Bound */}
      <div 
        ref={glowRef}
        className="cursor-glow" 
      ></div>

      {/* 4. Cinematic Fullscreen Video Header - Orientation Aware */}
      <div className={`cinematic-hero-video-section fade-in orientation-${videoOrientation}`}>
        {isYouTube(homeVideoUrl) ? (
          <iframe
            className="cinematic-bg-video"
            src={`https://www.youtube.com/embed/${getYouTubeId(homeVideoUrl)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${getYouTubeId(homeVideoUrl)}&playsinline=1`}
            frameBorder="0"
            allow="autoplay; encrypted-media"
            allowFullScreen
            style={{ pointerEvents: 'none', width: '100%', height: '150%', objectFit: 'cover' }}
          ></iframe>
        ) : (
          <video 
            ref={videoRef}
            key={homeVideoUrl} 
            className="cinematic-bg-video" 
            autoPlay 
            loop 
            muted 
            playsInline
            onLoadedMetadata={handleLoadedMetadata}
          >
            <source src={resolveMediaUrl(homeVideoUrl)} />
          </video>
        )}
        <div className="cinematic-video-overlay-gradient"></div>
        
        <div className="cinematic-titles-overlay">
          <InlineEditableText
            as="h1"
            className="cinematic-main-title"
            value={activeContent.heroTitle}
            isEditable={isEditablePreview}
            onChange={(val) => handleFieldChange('heroTitle', val)}
          />
          <InlineEditableText
            as="h3"
            className="cinematic-sub-title"
            value={activeContent.heroSubtitle}
            isEditable={isEditablePreview}
            onChange={(val) => handleFieldChange('heroSubtitle', val)}
          />
          
          <div className="cinematic-buttons-row">
            <button
              className="cinematic-btn primary-pink"
              onClick={() => !isEditablePreview && setShowModal(true)}
            >
              <InlineEditableText
                as="span"
                value={activeContent.heroButtonText}
                isEditable={isEditablePreview}
                onChange={(val) => handleFieldChange('heroButtonText', val)}
              />
            </button>
          </div>
        </div>

        <div className="cinematic-controls-overlay">
           <div className="control-left" onClick={togglePlayPause}>
             {isPlaying ? <LuPause className="control-icon" /> : <LuPlay className="control-icon" />}
             <span className="control-time">{currentTime} / {duration}</span>
           </div>
           <div className="control-right" onClick={toggleMute}>
             {isMuted ? <LuVolumeX className="control-icon" /> : <LuVolume2 className="control-icon" />}
           </div>
        </div>
      </div>

      {/* MOBILE ONLY: Join Now Button Below Video */}
      <div className="mobile-join-below-video">
        <button className="cinematic-btn primary-pink" onClick={() => !isEditablePreview && setShowModal(true)}>
          {activeContent.heroButtonText}
        </button>
      </div>

      {/* Editorial Soul Showcase Section */}
      <div className={`scroll-reveal ${previewContent ? 'scroll-active' : ''}`}>
        <SoulLanguageSection
          content={activeContent}
          isEditable={isEditablePreview}
          onFieldChange={handleFieldChange}
        />
      </div>

      {/* Masterpieces Graphic Section */}
      <div className={`scroll-reveal ${previewContent ? 'scroll-active' : ''}`} style={{ marginTop: '40px' }}>
        <MasterpieceGallery
          content={activeContent}
          isEditable={isEditablePreview}
          onFieldChange={handleFieldChange}
        />
      </div>

      <div className={`scroll-reveal ${previewContent ? 'scroll-active' : ''}`}>
        <GurusSection
          content={activeContent}
          isEditable={isEditablePreview}
          onFieldChange={handleFieldChange}
        />
      </div>

      <div className={`scroll-reveal ${previewContent ? 'scroll-active' : ''}`}>
        <TestimonialsSection
          content={activeContent}
          isEditable={isEditablePreview}
          onFieldChange={handleFieldChange}
        />
      </div>

      <div className={`scroll-reveal ${previewContent ? 'scroll-active' : ''}`}>
        <ComparisonSection
          content={activeContent}
          isEditable={isEditablePreview}
          onFieldChange={handleFieldChange}
          onComparisonFeatureChange={handleComparisonFeatureChange}
        />
      </div>

      {/* Infinite Scrolling Marquee */}
      <div className={`marquee-container scroll-reveal ${previewContent ? 'scroll-active' : ''}`}>
        <div className="marquee-content" style={isEditablePreview ? { animation: 'none', flexWrap: 'wrap', justifyContent: 'center' } : undefined}>
          {activeContent.marqueeItems.map((item, idx) => (
            <React.Fragment key={`m1-${idx}`}>
              <InlineEditableText
                as="span"
                className="marquee-item"
                value={item}
                isEditable={isEditablePreview}
                onChange={(val) => handleMarqueeChange(idx, val)}
              />
              <span className="marquee-item accent">❖</span>
            </React.Fragment>
          ))}
          {!isEditablePreview && activeContent.marqueeItems.map((item, idx) => (
            <React.Fragment key={`m2-${idx}`}>
              <span className="marquee-item">{item}</span>
              <span className="marquee-item accent">❖</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Glassmorphic Hero Section with Video Background */}
      <div className="modern-hero-wrapper scroll-reveal">
        {/* Ambient Floating Elements */}
        <div className="aesthetic-shape shape-1"></div>
        <div className="aesthetic-shape shape-2"></div>
        <div className="aesthetic-shape shape-3"></div>

        {/* Video Background Layer */}
        <div className="hero-video-container">
          {isYouTube(homeVideoUrl) ? (
            <iframe
              className="hero-bg-video"
              src={`https://www.youtube.com/embed/${getYouTubeId(homeVideoUrl)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${getYouTubeId(homeVideoUrl)}&playsinline=1`}
              frameBorder="0"
              allow="autoplay; encrypted-media"
              style={{ pointerEvents: 'none', width: '100%', height: '150%', objectFit: 'cover' }}
            ></iframe>
          ) : (
            <video key={homeVideoUrl} autoPlay loop muted playsInline className="hero-bg-video">
              <source src={resolveMediaUrl(homeVideoUrl)} />
            </video>
          )}
          <div className="video-overlay"></div>
        </div>

        <div className="glass-hero-panel hover-3d-card">
          <InlineEditableText
            as="h2"
            className="hero-title-modern"
            value={activeContent.modernHeroTitle}
            isEditable={isEditablePreview}
            multiline
            onChange={(val) => handleFieldChange('modernHeroTitle', val)}
          />
          <InlineEditableText
            as="p"
            className="hero-desc-modern"
            value={activeContent.modernHeroDescription}
            isEditable={isEditablePreview}
            multiline
            onChange={(val) => handleFieldChange('modernHeroDescription', val)}
          />
          <button
            className="modern-btn animated-gradient-btn"
            onClick={() => !isEditablePreview && setShowModal(true)}
          >
            <InlineEditableText
              as="span"
              value={activeContent.modernHeroButtonText}
              isEditable={isEditablePreview}
              onChange={(val) => handleFieldChange('modernHeroButtonText', val)}
            />
          </button>
        </div>
      </div>

      <div className={`scroll-reveal ${previewContent ? 'scroll-active' : ''}`} style={{ marginTop: '40px', marginBottom: '80px' }}>
        <FaqSection
          content={activeContent}
          isEditable={isEditablePreview}
          onFieldChange={handleFieldChange}
          onFaqChange={handleFaqChange}
        />
      </div>

      {/* Modern Glass Inquiry Modal */}
      {showModal && (
        <div className="modern-modal-overlay">
          <div className="modern-modal-content">
            <button className="modern-close-btn" onClick={() => setShowModal(false)}>&times;</button>
            <h3>{activeContent.inquiryModalTitle}</h3>

            <form onSubmit={handleSubmit} className="inquiry-form">
              <input type="text" placeholder="Full Name" required 
               value={formData.fullName} 
               onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
               className="modern-form-input"
              />
              <input 
              type="tel" placeholder="Phone Number" required 
              value={formData.phone} 
              onChange={(e) => setFormData({...formData, phone: e.target.value})} 
              className="modern-form-input"
              />
  
            <div className="modern-form-row">
              <select 
              required value={formData.gender} 
              onChange={(e) => setFormData({...formData, gender: e.target.value})}
              className="modern-form-select"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
    
              <input 
                type="number" placeholder="Age" required 
                value={formData.age} 
                onChange={(e) => setFormData({...formData, age: e.target.value})} 
                className="modern-form-input"
              />
            </div>

            <div className="dance-style-selection-wrapper">
              <label className="form-label-modern">Select Dance Style(s) <span style={{ color: 'var(--brand-pink)' }}>*</span></label>
              
              <div className="custom-dropdown-container" ref={dropdownRef}>
                <div 
                  className={`custom-dropdown-header ${isDropdownOpen ? 'active' : ''}`}
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <span className="dropdown-selected-text">
                    {selectedDanceStyles.length > 0 
                      ? selectedDanceStyles.map(style => style === 'Other' ? (otherDanceStyle ? `Other: ${otherDanceStyle}` : 'Other') : style).join(', ') 
                      : 'Select Dance Style(s)'}
                  </span>
                  <span className="dropdown-arrow">{isDropdownOpen ? '▲' : '▼'}</span>
                </div>
                
                {isDropdownOpen && (
                  <div className="custom-dropdown-list">
                    {['Semi-Classical', 'Ballet', 'Bollywood', 'Hip-Hop', 'Contemporary', 'Other'].map((style) => {
                      const isChecked = selectedDanceStyles.includes(style);
                      return (
                        <div 
                          key={style} 
                          className={`custom-dropdown-item ${isChecked ? 'selected' : ''}`}
                          onClick={() => {
                            if (selectedDanceStyles.includes(style)) {
                              setSelectedDanceStyles(selectedDanceStyles.filter(s => s !== style));
                            } else {
                              setSelectedDanceStyles([...selectedDanceStyles, style]);
                            }
                          }}
                        >
                          <input 
                            type="checkbox" 
                            checked={isChecked} 
                            readOnly 
                            className="custom-dropdown-checkbox"
                          />
                          <span className="custom-dropdown-item-text">{style}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className={`other-specify-container ${selectedDanceStyles.includes('Other') ? 'show' : ''}`} style={{ marginTop: '15px' }}>
                <input
                  type="text"
                  placeholder="Please specify your dance style..."
                  value={otherDanceStyle}
                  onChange={(e) => setOtherDanceStyle(e.target.value)}
                  className="modern-form-input"
                  required={selectedDanceStyles.includes('Other')}
                />
              </div>
            </div>

            <input 
              type="email" placeholder="Email" required 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              className="modern-form-input"
            />

            <select 
              required 
              value={formData.interest} 
              onChange={(e) => setFormData({...formData, interest: e.target.value})}
              className="modern-form-select"
            >
              <option value="">What are you interested in?</option>
              <option value="Education">Education</option>
              <option value="Sangeet Choreography">Sangeet Choreography</option>
              <option value="Dance Production">Dance Production</option>
              <option value="Healing Workshop">Healing Workshop</option>
            </select>

            <input 
              type="text" placeholder="Message" required 
              value={formData.message} 
              onChange={(e) => setFormData({...formData, message: e.target.value})} 
              className="modern-form-input"
            />

            <button type="submit" className="modern-btn animated-gradient-btn" style={{ width: '100%', marginTop: '10px' }}>
              {activeContent.inquirySubmitButtonText}
            </button>
          </form>
          </div>
        </div>
      )}

      {/* WhatsApp Success Popup */}
      <WhatsAppSuccessPopup 
        isOpen={showSuccessPopup}
        onClose={() => setShowSuccessPopup(false)}
        title={successPopupConfig.title}
        subtitle={successPopupConfig.subtitle}
        details={successPopupConfig.details}
        whatsappMessage={successPopupConfig.whatsappMessage}
        buttonText="Send Details on WhatsApp"
      />
    </div>
  );
};

export default Home;