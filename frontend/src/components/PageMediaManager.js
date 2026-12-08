import React, { useState } from 'react';
import axios from 'axios';
import { LuImage, LuVideo, LuUpload, LuPlus, LuTrash2 } from 'react-icons/lu';
import { resolveMediaUrl } from '../utils/media';

const API_BASE = 'https://ruh-dance-project.onrender.com';

const inferMediaType = (url = '') => {
  const lower = String(url).toLowerCase();
  if (/\.(mp4|webm|mov|avi|mkv)(\?.*)?$/.test(lower) || lower.includes('/video/')) {
    return 'video';
  }
  return 'image';
};

const PageMediaManager = ({ media = [], onChange, title = 'Photos & Videos' }) => {
  const [urlInput, setUrlInput] = useState('');
  const [mediaType, setMediaType] = useState('image');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const items = Array.isArray(media) ? media : [];

  const handleFileUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    setUploading(true);
    setUploadError('');
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const formData = new FormData();
      formData.append('media', file);

      let uploadedUrl = '';
      let uploadedType = file.type.startsWith('video/') ? 'video' : 'image';

      try {
        const res = await axios.post(`${API_BASE}/api/settings/upload-media`, formData, {
          headers,
          timeout: 120000
        });
        if (res.data?.success && res.data?.url) {
          uploadedUrl = res.data.url;
          uploadedType = res.data.mediaType || uploadedType;
        }
      } catch (primaryErr) {
        if (primaryErr.response?.status === 404) {
          const fallbackData = new FormData();
          fallbackData.append('title', caption.trim() || file.name || 'Page Media');
          fallbackData.append('description', caption.trim() || '');
          fallbackData.append('type', uploadedType === 'video' ? 'video' : 'photo');
          fallbackData.append('media', file);

          const fallbackRes = await axios.post(`${API_BASE}/api/gallery`, fallbackData, {
            headers,
            timeout: 120000
          });
          uploadedUrl = fallbackRes.data?.data?.mediaUrl || fallbackRes.data?.url || '';
        } else {
          throw primaryErr;
        }
      }

      if (uploadedUrl) {
        const nextItem = {
          url: uploadedUrl,
          mediaType: uploadedType,
          caption: caption.trim()
        };
        onChange([...items, nextItem]);
        setCaption('');
      } else {
        setUploadError('Upload failed. Please try again.');
      }
    } catch (err) {
      setUploadError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Upload failed. Please try again.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const resolvedType = mediaType || inferMediaType(trimmed);
    onChange([...items, { url: trimmed, mediaType: resolvedType, caption: caption.trim() }]);
    setUrlInput('');
    setCaption('');
    setUploadError('');
  };

  const handleRemove = (index) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const handleCaptionChange = (index, nextCaption) => {
    onChange(items.map((item, idx) => (idx === index ? { ...item, caption: nextCaption } : item)));
  };

  return (
    <div
      style={{
        background: 'rgba(0,0,0,0.2)',
        padding: '18px',
        borderRadius: '12px',
        border: '1px solid rgba(228,145,201,0.22)',
        marginTop: '14px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <h6 style={{ color: 'var(--typo-h3, var(--brand-pink))', margin: 0, fontWeight: 700 }}>
          {title} ({items.length})
        </h6>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px', color: 'var(--typo-body-muted, #ccc)' }}>
            Upload Photo or Video File
          </label>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 14px',
              borderRadius: '8px',
              background: 'rgba(228,145,201,0.14)',
              border: '1px solid rgba(228,145,201,0.4)',
              color: 'var(--typo-body, #fff)',
              cursor: uploading ? 'wait' : 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600
            }}
          >
            <LuUpload size={15} />
            {uploading ? 'Uploading...' : 'Choose Photo / Video'}
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleFileUpload}
              disabled={uploading}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px', color: 'var(--typo-body-muted, #ccc)' }}>
            Optional Caption
          </label>
          <input
            type="text"
            className="modal-form-input"
            placeholder="Caption (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            style={{ marginBottom: 0 }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '10px' }}>
        <select
          className="modal-form-input"
          value={mediaType}
          onChange={(e) => setMediaType(e.target.value)}
          style={{ width: '120px', marginBottom: 0 }}
        >
          <option value="image">Photo</option>
          <option value="video">Video</option>
        </select>
        <input
          type="text"
          className="modal-form-input"
          placeholder="Or paste Image / Video URL (https://...)"
          value={urlInput}
          onChange={(e) => {
            setUrlInput(e.target.value);
            setMediaType(inferMediaType(e.target.value));
          }}
          style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="master-small-btn add"
          style={{ padding: '9px 14px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
        >
          <LuPlus size={14} /> Add URL
        </button>
      </div>

      {uploadError && (
        <p style={{ color: '#ff6b6b', fontSize: '0.82rem', margin: '6px 0' }}>{uploadError}</p>
      )}

      {items.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '12px',
            marginTop: '14px'
          }}
        >
          {items.map((item, idx) => (
            <div
              key={`${item.url}-${idx}`}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '10px',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              <div style={{ position: 'relative', height: '120px', background: '#0b0c1f' }}>
                {item.mediaType === 'video' ? (
                  <video
                    src={resolveMediaUrl(item.url)}
                    controls
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <img
                    src={resolveMediaUrl(item.url)}
                    alt={item.caption || 'Page media'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
                <span
                  style={{
                    position: 'absolute',
                    top: '6px',
                    left: '6px',
                    background: 'rgba(0,0,0,0.65)',
                    color: '#fff',
                    padding: '2px 7px',
                    borderRadius: '6px',
                    fontSize: '0.7rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {item.mediaType === 'video' ? <LuVideo size={11} /> : <LuImage size={11} />}
                  {item.mediaType === 'video' ? 'Video' : 'Photo'}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  title="Remove media"
                  style={{
                    position: 'absolute',
                    top: '6px',
                    right: '6px',
                    background: 'rgba(220, 53, 69, 0.9)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '4px 6px',
                    cursor: 'pointer'
                  }}
                >
                  <LuTrash2 size={13} />
                </button>
              </div>
              <div style={{ padding: '8px' }}>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                  <button
                    type="button"
                    className="master-small-btn"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    title="Move Left / Up"
                    style={{
                      flex: 1,
                      padding: '4px 6px',
                      fontSize: '0.75rem',
                      opacity: idx === 0 ? 0.4 : 1,
                      cursor: idx === 0 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    ← Move Up
                  </button>
                  <button
                    type="button"
                    className="master-small-btn"
                    disabled={idx === items.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    title="Move Right / Down"
                    style={{
                      flex: 1,
                      padding: '4px 6px',
                      fontSize: '0.75rem',
                      opacity: idx === items.length - 1 ? 0.4 : 1,
                      cursor: idx === items.length - 1 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Move Down →
                  </button>
                </div>
                <input
                  type="text"
                  className="modal-form-input"
                  placeholder="Caption..."
                  value={item.caption || ''}
                  onChange={(e) => handleCaptionChange(idx, e.target.value)}
                  style={{ fontSize: '0.78rem', padding: '5px 8px', marginBottom: 0 }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PageMediaManager;
