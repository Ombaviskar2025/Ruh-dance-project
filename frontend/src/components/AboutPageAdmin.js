import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import {
  LuEye,
  LuSave,
  LuRotateCcw,
  LuPlus,
  LuTrash2,
  LuCheck,
  LuPencil,
  LuSparkles,
  LuX,
  LuLayoutGrid
} from 'react-icons/lu';
import About from '../pages/About';
import PageMediaManager from './PageMediaManager';
import {
  DEFAULT_ABOUT_PAGE,
  mergeAboutPage,
  cacheAboutPage
} from '../utils/aboutPageDefaults';
import './MasterPageAdmin.css';

const MAX_UNDO_STEPS = 40;

const AboutPageAdmin = ({ initialContent, onSaved }) => {
  const [savedContent, setSavedContent] = useState(() =>
    mergeAboutPage(initialContent)
  );
  const [draft, setDraft] = useState(() => mergeAboutPage(initialContent));
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const [viewMode, setViewMode] = useState('split');
  const [isInlineEditable, setIsInlineEditable] = useState(true);
  const [isFullScreenDemo, setIsFullScreenDemo] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    if (initialContent) {
      const merged = mergeAboutPage(initialContent);
      setSavedContent(merged);
      setDraft(merged);
    }
  }, [initialContent]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(savedContent),
    [draft, savedContent]
  );

  const commitDraftChange = useCallback((nextDraftOrUpdater) => {
    setDraft((prev) => {
      const next =
        typeof nextDraftOrUpdater === 'function'
          ? nextDraftOrUpdater(prev)
          : nextDraftOrUpdater;
      const normalizedNext = mergeAboutPage(next);
      if (JSON.stringify(normalizedNext) === JSON.stringify(prev)) {
        return prev;
      }
      setUndoStack((stack) => [...stack.slice(-(MAX_UNDO_STEPS - 1)), prev]);
      setRedoStack([]);
      return normalizedNext;
    });
  }, []);

  const handleFieldChange = useCallback(
    (field, value) => {
      commitDraftChange((prev) => ({ ...prev, [field]: value }));
    },
    [commitDraftChange]
  );

  const handleCoreValueChange = (index, value) => {
    commitDraftChange((prev) => ({
      ...prev,
      coreValues: prev.coreValues.map((item, idx) =>
        idx === index ? value : item
      )
    }));
  };

  const handleAddCoreValue = () => {
    commitDraftChange((prev) => ({
      ...prev,
      coreValues: [...prev.coreValues, 'New Value']
    }));
  };

  const handleRemoveCoreValue = (index) => {
    commitDraftChange((prev) => ({
      ...prev,
      coreValues: prev.coreValues.filter((_, idx) => idx !== index)
    }));
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previousState = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setRedoStack((stack) => [...stack, draft]);
    setDraft(previousState);
    setStatusMessage({
      type: 'success',
      text: 'Reverted last change (Undo).'
    });
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextState = redoStack[redoStack.length - 1];
    setRedoStack((stack) => stack.slice(0, -1));
    setUndoStack((stack) => [...stack, draft]);
    setDraft(nextState);
  };

  const handleResetToDefaults = () => {
    if (
      !window.confirm(
        'Reset all About page content back to the original defaults? You can still Undo before saving.'
      )
    ) {
      return;
    }
    commitDraftChange(mergeAboutPage(DEFAULT_ABOUT_PAGE));
    setStatusMessage({
      type: 'success',
      text: 'Restored default About texts. Click "Save Changes" to publish, or "Undo" to revert.'
    });
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    setStatusMessage(null);

    const cleaned = mergeAboutPage({
      ...draft,
      coreValues: draft.coreValues.map((v) => v.trim()).filter(Boolean)
    });

    try {
      const token = localStorage.getItem('token');
      const config = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined;

      await axios.post(
        'https://ruh-dance-project.onrender.com/api/settings',
        { aboutPage: cleaned },
        config
      );

      cacheAboutPage(cleaned);
      setSavedContent(cleaned);
      setDraft(cleaned);
      if (onSaved) onSaved(cleaned);
      setStatusMessage({
        type: 'success',
        text: 'About page changes saved and published to the live website!'
      });
    } catch (err) {
      console.error('Failed to save About page settings:', err);
      setStatusMessage({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'Failed to save changes to the server. Please check your connection and try again.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const showEditor = viewMode === 'edit' || viewMode === 'split';
  const showDemo = viewMode === 'demo' || viewMode === 'split';

  return (
    <div className="master-page-admin fade-in">
      <div className="master-page-toolbar">
        <div className="master-toolbar-left">
          <h3 className="master-toolbar-title">
            <LuSparkles size={20} style={{ color: 'var(--brand-pink)' }} />
            About Page Full Editor
            {hasUnsavedChanges ? (
              <span className="master-unsaved-pill">Unsaved Changes</span>
            ) : (
              <span className="master-saved-pill">Live &amp; Synced</span>
            )}
          </h3>
          <p className="master-toolbar-sub">
            Edit The Story of Ruh, Vision, Mission, and Core Values — or click directly inside the Live Demo.
          </p>
        </div>

        <div className="master-toolbar-actions">
          <div className="master-mode-group" role="group" aria-label="View mode">
            <button
              type="button"
              className={`master-mode-btn ${viewMode === 'edit' ? 'active' : ''}`}
              onClick={() => setViewMode('edit')}
            >
              <LuPencil size={14} /> Edit Form
            </button>
            <button
              type="button"
              className={`master-mode-btn ${viewMode === 'split' ? 'active' : ''}`}
              onClick={() => setViewMode('split')}
            >
              <LuLayoutGrid size={14} /> Split View
            </button>
            <button
              type="button"
              className={`master-mode-btn ${viewMode === 'demo' ? 'active' : ''}`}
              onClick={() => setViewMode('demo')}
            >
              <LuEye size={14} /> Show Live Demo
            </button>
          </div>

          {showDemo && (
            <button
              type="button"
              className={`master-action-btn ${isInlineEditable ? 'editable-active' : ''}`}
              onClick={() => setIsInlineEditable((v) => !v)}
            >
              <LuPencil size={15} />
              {isInlineEditable ? 'Full Page Editable: ON' : 'Full Page Editable: OFF'}
            </button>
          )}

          <button
            type="button"
            className="master-action-btn"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
          >
            <LuRotateCcw size={15} />
            Undo {undoStack.length > 0 ? `(${undoStack.length})` : ''}
          </button>

          {redoStack.length > 0 && (
            <button
              type="button"
              className="master-action-btn"
              onClick={handleRedo}
            >
              Redo ({redoStack.length})
            </button>
          )}

          <button
            type="button"
            className="master-action-btn"
            onClick={handleResetToDefaults}
          >
            Reset Defaults
          </button>

          <button
            type="button"
            className="master-action-btn save-primary"
            onClick={handleSaveChanges}
            disabled={isSaving}
          >
            <LuSave size={15} />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className={`master-status-banner ${statusMessage.type}`}>
          <LuCheck size={16} />
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className={`master-workspace mode-${viewMode}`}>
        {showEditor && (
          <div className="master-editor-column">
            <div className="master-section-card">
              <div className="master-section-body" style={{ borderTop: 'none' }}>
                <div className="master-field">
                  <label>Hero Title</label>
                  <input
                    className="master-input"
                    value={draft.heroTitle}
                    onChange={(e) => handleFieldChange('heroTitle', e.target.value)}
                  />
                </div>
                <div className="master-field">
                  <label>Hero Story Description</label>
                  <textarea
                    className="master-textarea"
                    value={draft.heroDescription}
                    onChange={(e) => handleFieldChange('heroDescription', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="master-section-card">
              <div className="master-section-body" style={{ borderTop: 'none' }}>
                <div className="master-field-grid">
                  <div className="master-field">
                    <label>Vision Card Title</label>
                    <input
                      className="master-input"
                      value={draft.visionTitle}
                      onChange={(e) => handleFieldChange('visionTitle', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Mission Card Title</label>
                    <input
                      className="master-input"
                      value={draft.missionTitle}
                      onChange={(e) => handleFieldChange('missionTitle', e.target.value)}
                    />
                  </div>
                </div>
                <div className="master-field">
                  <label>Vision Description</label>
                  <textarea
                    className="master-textarea"
                    value={draft.visionDescription}
                    onChange={(e) => handleFieldChange('visionDescription', e.target.value)}
                  />
                </div>
                <div className="master-field">
                  <label>Mission Description</label>
                  <textarea
                    className="master-textarea"
                    value={draft.missionDescription}
                    onChange={(e) => handleFieldChange('missionDescription', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="master-section-card">
              <div className="master-section-body" style={{ borderTop: 'none' }}>
                <div className="master-field">
                  <label>Core Values Section Title</label>
                  <input
                    className="master-input"
                    value={draft.valuesTitle}
                    onChange={(e) => handleFieldChange('valuesTitle', e.target.value)}
                  />
                </div>
                {draft.coreValues.map((val, idx) => (
                  <div className="master-list-item-row" key={idx}>
                    <input
                      className="master-input"
                      style={{ flex: 1 }}
                      value={val}
                      onChange={(e) => handleCoreValueChange(idx, e.target.value)}
                    />
                    {draft.coreValues.length > 1 && (
                      <button
                        type="button"
                        className="master-small-btn danger"
                        onClick={() => handleRemoveCoreValue(idx)}
                      >
                        <LuTrash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="master-small-btn add" onClick={handleAddCoreValue}>
                  <LuPlus size={14} /> Add Core Value
                </button>
              </div>
            </div>

            <div className="master-section-card">
              <div className="master-section-body" style={{ borderTop: 'none' }}>
                <h6 style={{ color: 'var(--typo-h3, var(--brand-pink))', marginBottom: '10px', fontWeight: 700 }}>
                  Meet Your Founder
                </h6>
                <label className="master-field-label">Founder Section Title</label>
                <input
                  type="text"
                  className="master-input"
                  value={draft.founderTitle || ''}
                  onChange={(e) => handleFieldChange('founderTitle', e.target.value)}
                  placeholder="Meet Your Founder"
                />
                <label className="master-field-label" style={{ marginTop: '10px' }}>Founder Info / Bio</label>
                <textarea
                  className="master-textarea"
                  rows={4}
                  value={draft.founderDescription || ''}
                  onChange={(e) => handleFieldChange('founderDescription', e.target.value)}
                  placeholder="Share your founder's story..."
                />
                <PageMediaManager
                  media={draft.founderMedia || []}
                  onChange={(nextMedia) => handleFieldChange('founderMedia', nextMedia)}
                  title="Founder Photos & Videos"
                />
              </div>
            </div>

            <div className="master-section-card">
              <div className="master-section-body" style={{ borderTop: 'none' }}>
                <h6 style={{ color: 'var(--typo-h3, var(--brand-pink))', marginBottom: '10px', fontWeight: 700 }}>
                  Section Order (Move Up / Down)
                </h6>
                {(draft.sectionOrder || ['hero', 'visionMission', 'founder', 'values', 'media']).map((secKey, idx, arr) => {
                  const labels = {
                    hero: 'The Story of Ruh (Hero)',
                    visionMission: 'Vision & Mission',
                    founder: 'Meet Your Founder',
                    values: 'Our Core Values',
                    media: 'About Page Photos & Videos'
                  };
                  return (
                    <div
                      key={secKey}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        marginBottom: '6px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(228,145,201,0.2)'
                      }}
                    >
                      <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{labels[secKey] || secKey}</span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="master-small-btn"
                          disabled={idx === 0}
                          onClick={() => {
                            const next = [...arr];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            handleFieldChange('sectionOrder', next);
                          }}
                        >
                          ↑ Up
                        </button>
                        <button
                          type="button"
                          className="master-small-btn"
                          disabled={idx === arr.length - 1}
                          onClick={() => {
                            const next = [...arr];
                            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                            handleFieldChange('sectionOrder', next);
                          }}
                        >
                          ↓ Down
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="master-section-card">
              <div className="master-section-body" style={{ borderTop: 'none' }}>
                <PageMediaManager
                  media={draft.media || []}
                  onChange={(nextMedia) => handleFieldChange('media', nextMedia)}
                  title="About Page Photos & Videos"
                />
              </div>
            </div>
          </div>
        )}

        {showDemo && (
          <div className={`master-live-demo-shell ${isFullScreenDemo ? 'fullscreen' : ''}`}>
            <div className="master-demo-topbar">
              <div className="master-demo-dots">
                <span className="master-demo-dot" style={{ background: '#ff5f56' }}></span>
                <span className="master-demo-dot" style={{ background: '#ffbd2e' }}></span>
                <span className="master-demo-dot" style={{ background: '#27c93f' }}></span>
                <strong style={{ color: '#fff', marginLeft: '6px' }}>About Page Live Demo</strong>
                <span style={{ opacity: 0.7 }}>
                  {isInlineEditable
                    ? '— Click any title, paragraph, or value pill to edit directly'
                    : '— Read-only live preview'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  className="master-small-btn"
                  onClick={() => setIsFullScreenDemo((v) => !v)}
                >
                  {isFullScreenDemo ? <><LuX size={13} /> Exit Fullscreen</> : 'Expand Live Demo'}
                </button>
              </div>
            </div>

            <div className="master-demo-viewport" style={{ padding: '24px' }}>
              <About
                previewContent={draft}
                isEditablePreview={isInlineEditable}
                onPreviewChange={commitDraftChange}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AboutPageAdmin;
