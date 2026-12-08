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
  LuLayoutGrid,
  LuChevronRight
} from 'react-icons/lu';
import Home from '../pages/Home';
import {
  DEFAULT_MASTER_PAGE,
  mergeMasterPage,
  cacheMasterPage
} from '../utils/masterPageDefaults';
import './MasterPageAdmin.css';

const MAX_UNDO_STEPS = 40;

const MasterPageAdmin = ({ initialContent, onSaved }) => {
  const [savedContent, setSavedContent] = useState(() =>
    mergeMasterPage(initialContent)
  );
  const [draft, setDraft] = useState(() => mergeMasterPage(initialContent));
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // 'edit' | 'split' | 'demo'
  const [viewMode, setViewMode] = useState('split');
  const [isInlineEditable, setIsInlineEditable] = useState(true);
  const [isFullScreenDemo, setIsFullScreenDemo] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const [openSections, setOpenSections] = useState({
    hero: true,
    soul: false,
    signature: false,
    gurus: false,
    testimonials: false,
    comparison: false,
    marquee: false,
    modernHero: false,
    faq: false,
    inquiry: false
  });

  useEffect(() => {
    if (initialContent) {
      const merged = mergeMasterPage(initialContent);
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
      const normalizedNext = mergeMasterPage(next);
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
        'Reset all Master Page titles and paragraphs back to the original defaults? You can still Undo before saving.'
      )
    ) {
      return;
    }
    commitDraftChange(mergeMasterPage(DEFAULT_MASTER_PAGE));
    setStatusMessage({
      type: 'success',
      text: 'Restored default texts. Click "Save Changes" to publish, or "Undo" to revert.'
    });
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    setStatusMessage(null);

    const cleaned = mergeMasterPage({
      ...draft,
      comparisonFeatures: draft.comparisonFeatures.filter((f) =>
        f.name.trim()
      ),
      marqueeItems: draft.marqueeItems.map((m) => m.trim()).filter(Boolean),
      faqs: draft.faqs.filter(
        (f) => f.question.trim() || f.answer.trim()
      )
    });

    try {
      const token = localStorage.getItem('token');
      const config = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : undefined;

      await axios.post(
        'https://ruh-dance-project.onrender.com/api/settings',
        { masterPage: cleaned },
        config
      );

      cacheMasterPage(cleaned);
      setSavedContent(cleaned);
      setDraft(cleaned);
      if (onSaved) onSaved(cleaned);
      setStatusMessage({
        type: 'success',
        text: 'Master Page changes saved and published to the live website!'
      });
    } catch (err) {
      console.error('Failed to save Master Page settings:', err);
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

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Comparison list helpers
  const handleComparisonChange = (index, field, value) => {
    commitDraftChange((prev) => ({
      ...prev,
      comparisonFeatures: prev.comparisonFeatures.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleAddComparisonRow = () => {
    commitDraftChange((prev) => ({
      ...prev,
      comparisonFeatures: [
        ...prev.comparisonFeatures,
        { name: 'New Feature', ruh: true, other: false }
      ]
    }));
  };

  const handleRemoveComparisonRow = (index) => {
    commitDraftChange((prev) => ({
      ...prev,
      comparisonFeatures: prev.comparisonFeatures.filter((_, idx) => idx !== index)
    }));
  };

  // Marquee helpers
  const handleMarqueeChange = (index, value) => {
    commitDraftChange((prev) => ({
      ...prev,
      marqueeItems: prev.marqueeItems.map((item, idx) =>
        idx === index ? value : item
      )
    }));
  };

  const handleAddMarqueeItem = () => {
    commitDraftChange((prev) => ({
      ...prev,
      marqueeItems: [...prev.marqueeItems, 'New Style']
    }));
  };

  const handleRemoveMarqueeItem = (index) => {
    commitDraftChange((prev) => ({
      ...prev,
      marqueeItems: prev.marqueeItems.filter((_, idx) => idx !== index)
    }));
  };

  // FAQ helpers
  const handleFaqChange = (index, field, value) => {
    commitDraftChange((prev) => ({
      ...prev,
      faqs: prev.faqs.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleAddFaq = () => {
    commitDraftChange((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        { question: 'New Question?', answer: 'Enter your answer here.' }
      ]
    }));
  };

  const handleRemoveFaq = (index) => {
    commitDraftChange((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, idx) => idx !== index)
    }));
  };

  const renderSectionHeader = (key, title, badge) => (
    <button
      type="button"
      className="master-section-header"
      onClick={() => toggleSection(key)}
    >
      <span className="master-section-header-title">
        <LuChevronRight
          size={16}
          style={{
            transform: openSections[key] ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            color: 'var(--brand-pink)'
          }}
        />
        {title}
      </span>
      {badge && <span className="master-section-badge">{badge}</span>}
    </button>
  );

  const showEditor = viewMode === 'edit' || viewMode === 'split';
  const showDemo = viewMode === 'demo' || viewMode === 'split';

  return (
    <div className="master-page-admin fade-in">
      {/* Sticky Top Toolbar */}
      <div className="master-page-toolbar">
        <div className="master-toolbar-left">
          <h3 className="master-toolbar-title">
            <LuSparkles size={20} style={{ color: 'var(--brand-pink)' }} />
            Master Page Editor
            {hasUnsavedChanges ? (
              <span className="master-unsaved-pill">Unsaved Changes</span>
            ) : (
              <span className="master-saved-pill">Live &amp; Synced</span>
            )}
          </h3>
          <p className="master-toolbar-sub">
            Edit every title, paragraph, button, and FAQ on the Master Page — or click directly inside the Live Demo.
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
              title="Toggle direct inline editing on the Live Demo"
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
            title="Undo last change"
          >
            <LuRotateCcw size={15} />
            Undo {undoStack.length > 0 ? `(${undoStack.length})` : ''}
          </button>

          {redoStack.length > 0 && (
            <button
              type="button"
              className="master-action-btn"
              onClick={handleRedo}
              title="Redo change"
            >
              Redo ({redoStack.length})
            </button>
          )}

          <button
            type="button"
            className="master-action-btn"
            onClick={handleResetToDefaults}
            title="Reset all fields to default text"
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
        {/* Structured Full-Page Editor */}
        {showEditor && (
          <div className="master-editor-column">
            {/* 1. Hero Section */}
            <div className="master-section-card">
              {renderSectionHeader('hero', '1. Hero Video Overlay', 'Title & CTA')}
              {openSections.hero && (
                <div className="master-section-body">
                  <div className="master-field-grid">
                    <div className="master-field">
                      <label>Hero Main Title</label>
                      <input
                        className="master-input"
                        value={draft.heroTitle}
                        onChange={(e) => handleFieldChange('heroTitle', e.target.value)}
                      />
                    </div>
                    <div className="master-field">
                      <label>Hero Subtitle</label>
                      <input
                        className="master-input"
                        value={draft.heroSubtitle}
                        onChange={(e) => handleFieldChange('heroSubtitle', e.target.value)}
                      />
                    </div>
                    <div className="master-field">
                      <label>Hero Button Text</label>
                      <input
                        className="master-input"
                        value={draft.heroButtonText}
                        onChange={(e) => handleFieldChange('heroButtonText', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Editorial Soul Showcase */}
            <div className="master-section-card">
              {renderSectionHeader('soul', '2. Language Your Soul Section', 'Headline & 2 Columns')}
              {openSections.soul && (
                <div className="master-section-body">
                  <div className="master-field">
                    <label>Eyebrow Label</label>
                    <input
                      className="master-input"
                      value={draft.soulEyebrow ?? DEFAULT_MASTER_PAGE.soulEyebrow}
                      onChange={(e) => handleFieldChange('soulEyebrow', e.target.value)}
                    />
                  </div>
                  <div className="master-field-grid">
                    <div className="master-field">
                      <label>Bold Uppercase Title</label>
                      <input
                        className="master-input"
                        value={draft.soulBoldTitle}
                        onChange={(e) => handleFieldChange('soulBoldTitle', e.target.value)}
                      />
                    </div>
                    <div className="master-field">
                      <label>Italic Serif Title</label>
                      <input
                        className="master-input"
                        value={draft.soulItalicTitle}
                        onChange={(e) => handleFieldChange('soulItalicTitle', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="master-field">
                    <label>Left Column Paragraph</label>
                    <textarea
                      className="master-textarea"
                      value={draft.soulLeftParagraph}
                      onChange={(e) => handleFieldChange('soulLeftParagraph', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Right Column Paragraph</label>
                    <textarea
                      className="master-textarea"
                      value={draft.soulRightParagraph}
                      onChange={(e) => handleFieldChange('soulRightParagraph', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Dancer / Section Image URL (Leave blank for default)</label>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <input
                        className="master-input"
                        style={{ flex: 1, minWidth: '180px' }}
                        placeholder="https://... (optional)"
                        value={draft.soulImageUrl || ''}
                        onChange={(e) => handleFieldChange('soulImageUrl', e.target.value)}
                      />
                      <label className="master-small-btn add" style={{ cursor: 'pointer', margin: 0 }}>
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const token = localStorage.getItem('token');
                              const fd = new FormData();
                              fd.append('media', file);
                              const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings/upload-media', fd, {
                                headers: {
                                  'Content-Type': 'multipart/form-data',
                                  ...(token ? { Authorization: `Bearer ${token}` } : {})
                                }
                              });
                              if (res.data?.url) handleFieldChange('soulImageUrl', res.data.url);
                            } catch (err) {
                              alert('Image upload failed.');
                            } finally {
                              e.target.value = '';
                            }
                          }}
                        />
                      </label>
                      {draft.soulImageUrl && (
                        <button
                          type="button"
                          className="master-small-btn danger"
                          onClick={() => handleFieldChange('soulImageUrl', '')}
                        >
                          Use Default
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Signature Performances */}
            <div className="master-section-card">
              {renderSectionHeader('signature', '2. Signature Performances', 'Title & Paragraph')}
              {openSections.signature && (
                <div className="master-section-body">
                  <div className="master-field">
                    <label>Section Title</label>
                    <input
                      className="master-input"
                      value={draft.signatureTitle}
                      onChange={(e) => handleFieldChange('signatureTitle', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Section Paragraph / Subtitle</label>
                    <textarea
                      className="master-textarea"
                      value={draft.signatureSubtitle}
                      onChange={(e) => handleFieldChange('signatureSubtitle', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 3. Gurus Section */}
            <div className="master-section-card">
              {renderSectionHeader('gurus', '3. Gurus Section', 'Title & Paragraph')}
              {openSections.gurus && (
                <div className="master-section-body">
                  <div className="master-field">
                    <label>Gurus Title</label>
                    <input
                      className="master-input"
                      value={draft.gurusTitle}
                      onChange={(e) => handleFieldChange('gurusTitle', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Gurus Paragraph</label>
                    <textarea
                      className="master-textarea"
                      value={draft.gurusSubtitle}
                      onChange={(e) => handleFieldChange('gurusSubtitle', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Empty State Text</label>
                    <input
                      className="master-input"
                      value={draft.gurusEmptyText}
                      onChange={(e) => handleFieldChange('gurusEmptyText', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4. Testimonials Section */}
            <div className="master-section-card">
              {renderSectionHeader('testimonials', '4. What Students Say (Testimonials)', 'Badge, Title & Paragraph')}
              {openSections.testimonials && (
                <div className="master-section-body">
                  <div className="master-field-grid">
                    <div className="master-field">
                      <label>Top Badge</label>
                      <input
                        className="master-input"
                        value={draft.testimonialsBadge}
                        onChange={(e) => handleFieldChange('testimonialsBadge', e.target.value)}
                      />
                    </div>
                    <div className="master-field">
                      <label>Testimonials Title</label>
                      <input
                        className="master-input"
                        value={draft.testimonialsTitle}
                        onChange={(e) => handleFieldChange('testimonialsTitle', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="master-field">
                    <label>Testimonials Paragraph</label>
                    <textarea
                      className="master-textarea"
                      value={draft.testimonialsSubtitle}
                      onChange={(e) => handleFieldChange('testimonialsSubtitle', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 5. Why Choose Ruh Dance (Comparison) */}
            <div className="master-section-card">
              {renderSectionHeader(
                'comparison',
                '5. Why Choose Ruh Dance?',
                `${draft.comparisonFeatures.length} Rows`
              )}
              {openSections.comparison && (
                <div className="master-section-body">
                  <div className="master-field">
                    <label>Section Title</label>
                    <input
                      className="master-input"
                      value={draft.comparisonTitle}
                      onChange={(e) => handleFieldChange('comparisonTitle', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Section Paragraph</label>
                    <textarea
                      className="master-textarea"
                      value={draft.comparisonSubtitle}
                      onChange={(e) => handleFieldChange('comparisonSubtitle', e.target.value)}
                    />
                  </div>
                  <div className="master-field-grid">
                    <div className="master-field">
                      <label>Column 1 Header</label>
                      <input
                        className="master-input"
                        value={draft.comparisonFeatureHeader}
                        onChange={(e) => handleFieldChange('comparisonFeatureHeader', e.target.value)}
                      />
                    </div>
                    <div className="master-field">
                      <label>Column 2 Header</label>
                      <input
                        className="master-input"
                        value={draft.comparisonOtherHeader}
                        onChange={(e) => handleFieldChange('comparisonOtherHeader', e.target.value)}
                      />
                    </div>
                    <div className="master-field">
                      <label>Column 3 Header</label>
                      <input
                        className="master-input"
                        value={draft.comparisonRuhHeader}
                        onChange={(e) => handleFieldChange('comparisonRuhHeader', e.target.value)}
                      />
                    </div>
                  </div>

                  {draft.comparisonFeatures.map((feat, idx) => (
                    <div className="master-list-item" key={idx}>
                      <div className="master-list-item-row">
                        <input
                          className="master-input"
                          style={{ flex: 1, minWidth: '180px' }}
                          value={feat.name}
                          onChange={(e) => handleComparisonChange(idx, 'name', e.target.value)}
                          placeholder="Feature name"
                        />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fff', fontSize: '0.8rem' }}>
                          <input
                            type="checkbox"
                            checked={Boolean(feat.other)}
                            onChange={(e) => handleComparisonChange(idx, 'other', e.target.checked)}
                          />
                          Other
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#fff', fontSize: '0.8rem' }}>
                          <input
                            type="checkbox"
                            checked={Boolean(feat.ruh)}
                            onChange={(e) => handleComparisonChange(idx, 'ruh', e.target.checked)}
                          />
                          Ruh
                        </label>
                        {draft.comparisonFeatures.length > 1 && (
                          <button
                            type="button"
                            className="master-small-btn danger"
                            onClick={() => handleRemoveComparisonRow(idx)}
                          >
                            <LuTrash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button type="button" className="master-small-btn add" onClick={handleAddComparisonRow}>
                    <LuPlus size={14} /> Add Comparison Row
                  </button>
                </div>
              )}
            </div>

            {/* 6. Marquee Strip */}
            <div className="master-section-card">
              {renderSectionHeader(
                'marquee',
                '6. Dance Styles Marquee Strip',
                `${draft.marqueeItems.length} Items`
              )}
              {openSections.marquee && (
                <div className="master-section-body">
                  {draft.marqueeItems.map((item, idx) => (
                    <div className="master-list-item-row" key={idx}>
                      <input
                        className="master-input"
                        style={{ flex: 1 }}
                        value={item}
                        onChange={(e) => handleMarqueeChange(idx, e.target.value)}
                      />
                      {draft.marqueeItems.length > 1 && (
                        <button
                          type="button"
                          className="master-small-btn danger"
                          onClick={() => handleRemoveMarqueeItem(idx)}
                        >
                          <LuTrash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="master-small-btn add" onClick={handleAddMarqueeItem}>
                    <LuPlus size={14} /> Add Marquee Style
                  </button>
                </div>
              )}
            </div>

            {/* 7. Where Classical Meets Modern Expression */}
            <div className="master-section-card">
              {renderSectionHeader('modernHero', '7. Classical Meets Modern Section', 'Title, Paragraph & Button')}
              {openSections.modernHero && (
                <div className="master-section-body">
                  <div className="master-field">
                    <label>Section Title</label>
                    <input
                      className="master-input"
                      value={draft.modernHeroTitle}
                      onChange={(e) => handleFieldChange('modernHeroTitle', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>Section Paragraph</label>
                    <textarea
                      className="master-textarea"
                      value={draft.modernHeroDescription}
                      onChange={(e) => handleFieldChange('modernHeroDescription', e.target.value)}
                    />
                  </div>
                  <div className="master-field">
                    <label>CTA Button Text</label>
                    <input
                      className="master-input"
                      value={draft.modernHeroButtonText}
                      onChange={(e) => handleFieldChange('modernHeroButtonText', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 8. FAQ Section */}
            <div className="master-section-card">
              {renderSectionHeader(
                'faq',
                '8. Frequently Asked Questions',
                `${draft.faqs.length} FAQs`
              )}
              {openSections.faq && (
                <div className="master-section-body">
                  <div className="master-field">
                    <label>FAQ Section Title</label>
                    <input
                      className="master-input"
                      value={draft.faqTitle}
                      onChange={(e) => handleFieldChange('faqTitle', e.target.value)}
                    />
                  </div>
                  {draft.faqs.map((faq, idx) => (
                    <div className="master-list-item" key={idx}>
                      <div className="master-list-item-row" style={{ justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-pink)' }}>
                          FAQ #{idx + 1}
                        </span>
                        {draft.faqs.length > 1 && (
                          <button
                            type="button"
                            className="master-small-btn danger"
                            onClick={() => handleRemoveFaq(idx)}
                          >
                            <LuTrash2 size={14} /> Remove
                          </button>
                        )}
                      </div>
                      <input
                        className="master-input"
                        value={faq.question}
                        onChange={(e) => handleFaqChange(idx, 'question', e.target.value)}
                        placeholder="Question"
                      />
                      <textarea
                        className="master-textarea"
                        value={faq.answer}
                        onChange={(e) => handleFaqChange(idx, 'answer', e.target.value)}
                        placeholder="Answer paragraph"
                      />
                    </div>
                  ))}
                  <button type="button" className="master-small-btn add" onClick={handleAddFaq}>
                    <LuPlus size={14} /> Add FAQ Item
                  </button>
                </div>
              )}
            </div>

            {/* 9. Inquiry Modal */}
            <div className="master-section-card">
              {renderSectionHeader('inquiry', '9. Join / Inquiry Modal', 'Modal Title & Submit')}
              {openSections.inquiry && (
                <div className="master-section-body">
                  <div className="master-field-grid">
                    <div className="master-field">
                      <label>Modal Title</label>
                      <input
                        className="master-input"
                        value={draft.inquiryModalTitle}
                        onChange={(e) => handleFieldChange('inquiryModalTitle', e.target.value)}
                      />
                    </div>
                    <div className="master-field">
                      <label>Submit Button Text</label>
                      <input
                        className="master-input"
                        value={draft.inquirySubmitButtonText}
                        onChange={(e) => handleFieldChange('inquirySubmitButtonText', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Live Demo (Full Page Editable Preview) */}
        {showDemo && (
          <div className={`master-live-demo-shell ${isFullScreenDemo ? 'fullscreen' : ''}`}>
            <div className="master-demo-topbar">
              <div className="master-demo-dots">
                <span className="master-demo-dot" style={{ background: '#ff5f56' }}></span>
                <span className="master-demo-dot" style={{ background: '#ffbd2e' }}></span>
                <span className="master-demo-dot" style={{ background: '#27c93f' }}></span>
                <strong style={{ color: '#fff', marginLeft: '6px' }}>Live Demo Preview</strong>
                <span style={{ opacity: 0.7 }}>
                  {isInlineEditable
                    ? '— Click any title or paragraph below to edit directly'
                    : '— Read-only live preview'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isFullScreenDemo && (
                  <>
                    <button
                      type="button"
                      className="master-small-btn"
                      onClick={handleUndo}
                      disabled={undoStack.length === 0}
                    >
                      <LuRotateCcw size={13} /> Undo
                    </button>
                    <button
                      type="button"
                      className="master-small-btn"
                      style={{ background: 'var(--brand-purple)', borderColor: 'transparent' }}
                      onClick={handleSaveChanges}
                      disabled={isSaving}
                    >
                      <LuSave size={13} /> {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="master-small-btn"
                  onClick={() => setIsFullScreenDemo((v) => !v)}
                >
                  {isFullScreenDemo ? <><LuX size={13} /> Exit Fullscreen</> : 'Expand Live Demo'}
                </button>
              </div>
            </div>

            <div className="master-demo-viewport">
              <Home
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

export default MasterPageAdmin;
