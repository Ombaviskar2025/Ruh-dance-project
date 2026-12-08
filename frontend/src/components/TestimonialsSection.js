import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TestimonialsSection.css';
import { LuStar } from 'react-icons/lu';
import { DEFAULT_MASTER_PAGE } from '../utils/masterPageDefaults';
import InlineEditableText from './InlineEditableText';

const TestimonialsSection = ({ content, isEditable = false, onFieldChange }) => {
  const testimonialsBadge = content?.testimonialsBadge ?? DEFAULT_MASTER_PAGE.testimonialsBadge;
  const testimonialsTitle = content?.testimonialsTitle ?? DEFAULT_MASTER_PAGE.testimonialsTitle;
  const testimonialsSubtitle = content?.testimonialsSubtitle ?? DEFAULT_MASTER_PAGE.testimonialsSubtitle;
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const API_BASE = process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : 'https://ruh-dance-project.onrender.com';
        const res = await axios.get(`${API_BASE}/api/testimonials`);
        if (res.data.success) {
          setTestimonials(res.data.testimonials);
        }
      } catch (err) {
        console.error("Error fetching testimonials:", err);
      }
    };
    fetchTestimonials();
  }, []);

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8; // Up to 8 degrees vertical tilt
    const rotateY = ((x - centerX) / centerX) * 8;  // Up to 8 degrees horizontal tilt
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-12px)`;
  };

  const handleMouseLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = '';
  };

  if (testimonials.length === 0 && !isEditable) return null; // Don't show if empty

  const renderHighlightedTitle = (title) => {
    const idx = title.indexOf('Students');
    if (idx === -1) return title;
    return (
      <>
        {title.slice(0, idx)}
        <span>Students</span>
        {title.slice(idx + 'Students'.length)}
      </>
    );
  };

  return (
    <section className="testimonials-wrapper fade-in">
      <InlineEditableText
        as="div"
        className="testimonials-badge"
        value={testimonialsBadge}
        isEditable={isEditable}
        onChange={(val) => onFieldChange && onFieldChange('testimonialsBadge', val)}
      />
      {isEditable ? (
        <InlineEditableText
          as="h2"
          className="testimonials-title"
          value={testimonialsTitle}
          isEditable={isEditable}
          onChange={(val) => onFieldChange && onFieldChange('testimonialsTitle', val)}
        />
      ) : (
        <h2 className="testimonials-title">{renderHighlightedTitle(testimonialsTitle)}</h2>
      )}
      <InlineEditableText
        as="p"
        className="testimonials-subtitle"
        value={testimonialsSubtitle}
        isEditable={isEditable}
        multiline
        onChange={(val) => onFieldChange && onFieldChange('testimonialsSubtitle', val)}
      />
      
      <div className="testimonials-grid">
        {testimonials.slice(0, 3).map((testim) => (
          <div 
            className="testimonial-card" 
            key={testim._id}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <div className="quote-icon">"</div>
            <div className="rating-stars">
              {[...Array(testim.rating)].map((_, i) => (
                <LuStar key={i} fill="#f39c12" color="#f39c12" size={18} />
              ))}
              {[...Array(5 - testim.rating)].map((_, i) => (
                <LuStar key={`empty-${i}`} color="rgba(255,255,255,0.2)" size={18} />
              ))}
            </div>
            
            <p className="testimonial-text">
              {testim.text}
            </p>
            
            <div className="student-info">
              {testim.studentPhoto ? (
                <img src={testim.studentPhoto} alt={testim.studentName} className="student-photo" />
              ) : (
                <div className="student-avatar-placeholder">
                  {testim.studentName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="student-details">
                <h4>{testim.studentName}</h4>
                <span>{testim.danceStyle}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TestimonialsSection;
