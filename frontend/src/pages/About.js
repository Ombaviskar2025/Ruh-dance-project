import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css';
import {
  getCachedAboutPage,
  cacheAboutPage,
  mergeAboutPage
} from '../utils/aboutPageDefaults';
import InlineEditableText from '../components/InlineEditableText';
import PageMediaShowcase from '../components/PageMediaShowcase';

const About = ({ previewContent = null, isEditablePreview = false, onPreviewChange = null }) => {
  const [aboutPage, setAboutPage] = useState(() =>
    previewContent ? mergeAboutPage(previewContent) : getCachedAboutPage()
  );

  useEffect(() => {
    if (previewContent) {
      setAboutPage(mergeAboutPage(previewContent));
    }
  }, [previewContent]);

  useEffect(() => {
    if (previewContent) return undefined;

    const fetchAbout = async () => {
      try {
        const res = await axios.get('https://ruh-dance-project.onrender.com/api/settings?noCache=1');
        if (res.data?.success && res.data?.data?.aboutPage) {
          const cached = cacheAboutPage(res.data.data.aboutPage);
          setAboutPage(cached);
        }
      } catch {
        // Fallback silently to cached/default content
      }
    };
    fetchAbout();

    const handleUpdated = (e) => {
      if (e.detail) setAboutPage(mergeAboutPage(e.detail));
    };
    window.addEventListener('ruh-about-page-updated', handleUpdated);
    return () => window.removeEventListener('ruh-about-page-updated', handleUpdated);
  }, [previewContent]);

  const activeContent = previewContent ? mergeAboutPage(previewContent) : aboutPage;

  const handleFieldChange = (field, value) => {
    if (onPreviewChange) {
      onPreviewChange({ ...activeContent, [field]: value });
    }
  };

  const handleCoreValueChange = (index, value) => {
    if (!onPreviewChange) return;
    const updated = activeContent.coreValues.map((item, idx) =>
      idx === index ? value : item
    );
    onPreviewChange({ ...activeContent, coreValues: updated });
  };

  return (
    <div className="fade-in modern-page-content">
      {/* Hero Section for About */}
      <section className="glass-hero-panel" style={{ margin: '0 auto', marginBottom: '60px', maxWidth: '900px' }}>
        <InlineEditableText
          as="h2"
          className="hero-title-modern"
          value={activeContent.heroTitle}
          isEditable={isEditablePreview}
          onChange={(val) => handleFieldChange('heroTitle', val)}
        />
        <div style={{ width: '80px', height: '4px', background: 'var(--brand-pink)', margin: '20px auto' }}></div>
        <InlineEditableText
          as="p"
          className="hero-desc-modern"
          value={activeContent.heroDescription}
          isEditable={isEditablePreview}
          multiline
          onChange={(val) => handleFieldChange('heroDescription', val)}
        />
      </section>

      {/* Vision & Mission Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', maxWidth: '1000px', margin: '0 auto' }}>
        <div className="glass-hero-panel" style={{ padding: '40px' }}>
          <InlineEditableText
            as="h3"
            style={{ color: 'var(--typo-h3, var(--brand-pink))', fontFamily: 'var(--font-subheading, var(--font-display))', fontSize: '1.8rem', marginBottom: '15px' }}
            value={activeContent.visionTitle}
            isEditable={isEditablePreview}
            onChange={(val) => handleFieldChange('visionTitle', val)}
          />
          <InlineEditableText
            as="p"
            style={{ color: 'var(--typo-body, var(--light-gray))', lineHeight: '1.6' }}
            value={activeContent.visionDescription}
            isEditable={isEditablePreview}
            multiline
            onChange={(val) => handleFieldChange('visionDescription', val)}
          />
        </div>
        <div className="glass-hero-panel" style={{ padding: '40px' }}>
          <InlineEditableText
            as="h3"
            style={{ color: 'var(--typo-h3, var(--brand-pink))', fontFamily: 'var(--font-subheading, var(--font-display))', fontSize: '1.8rem', marginBottom: '15px' }}
            value={activeContent.missionTitle}
            isEditable={isEditablePreview}
            onChange={(val) => handleFieldChange('missionTitle', val)}
          />
          <InlineEditableText
            as="p"
            style={{ color: 'var(--typo-body, var(--light-gray))', lineHeight: '1.6' }}
            value={activeContent.missionDescription}
            isEditable={isEditablePreview}
            multiline
            onChange={(val) => handleFieldChange('missionDescription', val)}
          />
        </div>
      </div>

      {/* Artistic Values */}
      <section style={{ marginTop: '80px', textAlign: 'center' }}>
        <InlineEditableText
          as="h2"
          style={{ color: 'var(--typo-h2, var(--brand-pink))', fontFamily: 'var(--font-display)', fontSize: '2.2rem' }}
          value={activeContent.valuesTitle}
          isEditable={isEditablePreview}
          onChange={(val) => handleFieldChange('valuesTitle', val)}
        />
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px', flexWrap: 'wrap', gap: '20px' }}>
          {activeContent.coreValues.map((val, idx) => (
            <div key={idx} className="glass-hero-panel" style={{ padding: '15px 30px', borderRadius: '50px' }}>
              <InlineEditableText
                as="strong"
                value={val}
                isEditable={isEditablePreview}
                onChange={(nextVal) => handleCoreValueChange(idx, nextVal)}
              />
            </div>
          ))}
        </div>
      </section>

      <PageMediaShowcase media={activeContent.media} title="Photos & Videos" />
    </div>
  );
};

export default About;
