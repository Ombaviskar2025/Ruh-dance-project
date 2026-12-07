import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './PageLoader.css';
import { resolveMediaUrl } from '../utils/media';
import { getCachedLogoSettings, getLogoBorderRadius } from '../utils/logoDefaults';

const PageLoader = () => {
  const [loading, setLoading] = useState(false);
  const [logoSettings, setLogoSettings] = useState(() => getCachedLogoSettings());
  const location = useLocation();

  useEffect(() => {
    const handleLogoUpdated = (e) => {
      if (e.detail) setLogoSettings(e.detail);
    };
    window.addEventListener('ruh-logo-updated', handleLogoUpdated);
    return () => window.removeEventListener('ruh-logo-updated', handleLogoUpdated);
  }, []);

  useEffect(() => {
    setLoading(true);
    // Smooth transition delay
    const timer = setTimeout(() => {
      setLoading(false);
    }, 800); 

    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (!loading) return null;

  return (
    <div className="modern-page-loader">
      <div className="loader-content">
        <div className="loader-glow"></div>
        {logoSettings.showInLoader !== false && logoSettings.url && (
          <img
            src={resolveMediaUrl(logoSettings.url)}
            alt={logoSettings.altText || 'RUH Logo'}
            className="loader-logo-pulse"
            style={{
              objectFit: logoSettings.objectFit || 'cover',
              borderRadius: getLogoBorderRadius(logoSettings),
            }}
          />
        )}
        <h2 className="loader-text">
          {logoSettings.brandName || 'RUH'} <br/>
          <span>{logoSettings.brandSubtext || 'Dance Production'}</span>
        </h2>
      </div>
    </div>
  );
};

export default PageLoader;
