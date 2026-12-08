import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Form, FormGroup, Label, Input } from 'reactstrap';
import { LuPencil, LuPlus, LuTrash2, LuRotateCcw, LuSave } from 'react-icons/lu';
import '../App.css';
import { DEFAULT_PURPOSE_VISION, mergePurposeVision } from '../utils/purposeVisionDefaults';
import PageMediaShowcase from '../components/PageMediaShowcase';
import PageMediaManager from '../components/PageMediaManager';

const API_BASE =
  process.env.NODE_ENV === 'development'
    ? 'http://localhost:5000'
    : 'https://ruh-dance-project.onrender.com';

const PurposeVision = () => {
  const [content, setContent] = useState(() => {
    try {
      const cached = localStorage.getItem('ruh_purpose_vision');
      return cached ? mergePurposeVision(JSON.parse(cached)) : mergePurposeVision();
    } catch {
      return mergePurposeVision();
    }
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [draft, setDraft] = useState(() => mergePurposeVision(content));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    setIsAdmin(role === 'admin' && Boolean(token));

    const fetchPurposeVision = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/settings`);
        if (res.data?.success && res.data?.data?.purposeVision) {
          const incoming = mergePurposeVision(res.data.data.purposeVision);
          let cached = null;
          try {
            cached = JSON.parse(localStorage.getItem('ruh_purpose_vision') || 'null');
          } catch {}
          const merged = {
            ...incoming,
            media: incoming.media.length > 0 ? incoming.media : (Array.isArray(cached?.media) ? cached.media : [])
          };
          setContent(merged);
          localStorage.setItem('ruh_purpose_vision', JSON.stringify(merged));
        }
      } catch (err) {
        // Fallback to cached/default content silently
      }
    };
    fetchPurposeVision();
  }, []);

  const handleOpenEdit = () => {
    setDraft(mergePurposeVision(content));
    setShowEditModal(true);
  };

  const handlePointChange = (sectionKey, index, field, value) => {
    setDraft((prev) => {
      const updatedPoints = prev[sectionKey].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, [sectionKey]: updatedPoints };
    });
  };

  const handleAddPoint = (sectionKey) => {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: [...prev[sectionKey], { title: '', description: '' }]
    }));
  };

  const handleRemovePoint = (sectionKey, index) => {
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].filter((_, idx) => idx !== index)
    }));
  };

  const handleResetDraft = () => {
    if (window.confirm('Reset Purpose & Vision content back to defaults?')) {
      setDraft(mergePurposeVision(DEFAULT_PURPOSE_VISION));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const cleaned = mergePurposeVision({
      ...draft,
      purposePoints: draft.purposePoints.filter((p) => p.title.trim() || p.description.trim()),
      visionPoints: draft.visionPoints.filter((p) => p.title.trim() || p.description.trim())
    });

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE}/api/settings`,
        { purposeVision: cleaned },
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      );
      setContent(cleaned);
      localStorage.setItem('ruh_purpose_vision', JSON.stringify(cleaned));
      setShowEditModal(false);
    } catch (err) {
      // Persist locally if backend is unavailable
      setContent(cleaned);
      localStorage.setItem('ruh_purpose_vision', JSON.stringify(cleaned));
      setShowEditModal(false);
      alert('Saved locally. Backend sync failed—please check your connection.');
    } finally {
      setIsSaving(false);
    }
  };

  const renderPointsEditor = (sectionKey, label) => (
    <div style={{ marginTop: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <Label style={{ margin: 0, color: 'var(--brand-pink)', fontWeight: 600 }}>{label}</Label>
        <Button
          type="button"
          size="sm"
          onClick={() => handleAddPoint(sectionKey)}
          style={{
            background: 'rgba(228, 145, 201, 0.15)',
            border: '1px solid rgba(228, 145, 201, 0.4)',
            color: 'var(--brand-pink)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.78rem'
          }}
        >
          <LuPlus size={14} /> Add Point
        </Button>
      </div>
      {draft[sectionKey].map((point, idx) => (
        <div
          key={`${sectionKey}-${idx}`}
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '10px',
            padding: '12px',
            marginBottom: '10px'
          }}
        >
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
            <Input
              className="modal-form-input"
              placeholder="Point Title (e.g. Empowering Instructors)"
              value={point.title}
              onChange={(e) => handlePointChange(sectionKey, idx, 'title', e.target.value)}
              style={{ marginBottom: 0 }}
            />
            {draft[sectionKey].length > 1 && (
              <Button
                type="button"
                color="danger"
                outline
                size="sm"
                onClick={() => handleRemovePoint(sectionKey, idx)}
                title="Remove point"
              >
                <LuTrash2 size={14} />
              </Button>
            )}
          </div>
          <Input
            type="textarea"
            rows="2"
            className="modal-form-input"
            placeholder="Point description..."
            value={point.description}
            onChange={(e) => handlePointChange(sectionKey, idx, 'description', e.target.value)}
            style={{ marginBottom: 0 }}
          />
        </div>
      ))}
    </div>
  );

  return (
    <div className="fade-in modern-page-content" style={{ marginTop: '30px' }}>
      {/* Header Section */}
      <header style={{ textAlign: 'center', marginBottom: '60px', position: 'relative' }}>
        {isAdmin && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', maxWidth: '1200px', margin: '0 auto 16px' }}>
            <button
              type="button"
              onClick={handleOpenEdit}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                borderRadius: '24px',
                background: 'linear-gradient(135deg, var(--wine), var(--brand-purple))',
                border: '1px solid var(--brand-pink)',
                color: '#fff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(228, 145, 201, 0.25)'
              }}
            >
              <LuPencil size={15} /> Edit Purpose &amp; Vision
            </button>
          </div>
        )}
        <h1 className="hero-title-modern" style={{ fontSize: '3.5rem' }}>
          {content.pageTitle}
        </h1>
        <p className="hero-desc-modern" style={{ maxWidth: '800px' }}>
          {content.pageSubtitle}
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Purpose Section */}
        <section className="glass-hero-panel" style={{ padding: '50px', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ padding: '20px', borderRadius: '50%', background: 'rgba(228, 145, 201, 0.1)', boxShadow: '0 0 20px rgba(228, 145, 201, 0.2)' }}>
              <svg viewBox="0 0 24 24" width="36" height="36" fill="var(--brand-pink)">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
            <h2 style={{ color: 'var(--typo-h2, var(--brand-pink))', fontSize: '2.2rem', margin: 0, fontFamily: "var(--font-display, 'Playfair Display', serif)" }}>
              {content.purposeTitle}
            </h2>
          </div>
          <p style={{ color: 'var(--typo-body, #d1d5db)', lineHeight: '1.8', fontSize: '1.1rem', marginBottom: '25px' }}>
            {content.purposeDescription}
          </p>
          <ul style={{ color: 'var(--typo-body, var(--light-gray))', listStyleType: 'none', padding: 0, fontSize: '1.05rem', lineHeight: '1.6' }}>
            {content.purposePoints.map((point, idx) => (
              <li key={idx} style={{ marginBottom: '18px', paddingLeft: '35px', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, color: 'var(--typo-accent, var(--brand-pink))', fontSize: '1.4rem' }}>✦</span>
                {point.title && <strong style={{ color: 'var(--typo-h3, var(--brand-pink))' }}>{point.title}: </strong>}
                {point.description}
              </li>
            ))}
          </ul>
        </section>

        {/* Vision Section */}
        <section className="glass-hero-panel" style={{ padding: '50px', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ padding: '20px', borderRadius: '50%', background: 'rgba(228, 145, 201, 0.1)', boxShadow: '0 0 20px rgba(228, 145, 201, 0.2)' }}>
              <svg viewBox="0 0 24 24" width="36" height="36" fill="var(--brand-pink)">
                <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
              </svg>
            </div>
            <h2 style={{ color: 'var(--typo-h2, var(--brand-pink))', fontSize: '2.2rem', margin: 0, fontFamily: "var(--font-display, 'Playfair Display', serif)" }}>
              {content.visionTitle}
            </h2>
          </div>
          <p style={{ color: 'var(--typo-body, #d1d5db)', lineHeight: '1.8', fontSize: '1.1rem', marginBottom: '25px' }}>
            {content.visionDescription}
          </p>
          <ul style={{ color: 'var(--typo-body, var(--light-gray))', listStyleType: 'none', padding: 0, fontSize: '1.05rem', lineHeight: '1.6' }}>
            {content.visionPoints.map((point, idx) => (
              <li key={idx} style={{ marginBottom: '18px', paddingLeft: '35px', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0, color: 'var(--typo-accent, var(--brand-pink))', fontSize: '1.4rem' }}>✦</span>
                {point.title && <strong style={{ color: 'var(--typo-h3, var(--brand-pink))' }}>{point.title}: </strong>}
                {point.description}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {content.media && content.media.length > 0 && (
        <PageMediaShowcase media={content.media} title="Photos & Videos" />
      )}

      {content.quote && (
        <div style={{ marginTop: '60px', textAlign: 'center', opacity: 0.8 }}>
          <p style={{ fontStyle: 'italic', color: 'var(--typo-body-muted, #d1d5db)', fontSize: '1.1rem' }}>{content.quote}</p>
        </div>
      )}

      {/* Admin Inline Edit Modal */}
      <Modal isOpen={showEditModal} toggle={() => setShowEditModal(false)} size="lg" centered className="dark-modal">
        <ModalHeader toggle={() => setShowEditModal(false)}>Edit Purpose &amp; Vision</ModalHeader>
        <Form onSubmit={handleSave}>
          <ModalBody style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            <FormGroup>
              <Label>Page Title</Label>
              <Input
                className="modal-form-input"
                required
                value={draft.pageTitle}
                onChange={(e) => setDraft({ ...draft, pageTitle: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label>Page Subtitle</Label>
              <Input
                type="textarea"
                rows="3"
                className="modal-form-input"
                required
                value={draft.pageSubtitle}
                onChange={(e) => setDraft({ ...draft, pageSubtitle: e.target.value })}
              />
            </FormGroup>

            <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '18px 0' }} />

            <FormGroup>
              <Label style={{ color: 'var(--brand-pink)', fontWeight: 700 }}>Purpose Section Title</Label>
              <Input
                className="modal-form-input"
                required
                value={draft.purposeTitle}
                onChange={(e) => setDraft({ ...draft, purposeTitle: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label>Purpose Description</Label>
              <Input
                type="textarea"
                rows="3"
                className="modal-form-input"
                required
                value={draft.purposeDescription}
                onChange={(e) => setDraft({ ...draft, purposeDescription: e.target.value })}
              />
            </FormGroup>
            {renderPointsEditor('purposePoints', 'Purpose Key Points')}

            <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '18px 0' }} />

            <FormGroup>
              <Label style={{ color: 'var(--brand-pink)', fontWeight: 700 }}>Vision Section Title</Label>
              <Input
                className="modal-form-input"
                required
                value={draft.visionTitle}
                onChange={(e) => setDraft({ ...draft, visionTitle: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label>Vision Description</Label>
              <Input
                type="textarea"
                rows="3"
                className="modal-form-input"
                required
                value={draft.visionDescription}
                onChange={(e) => setDraft({ ...draft, visionDescription: e.target.value })}
              />
            </FormGroup>
            {renderPointsEditor('visionPoints', 'Vision Key Points')}

            <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '18px 0' }} />

            <FormGroup>
              <Label>Bottom Quote</Label>
              <Input
                className="modal-form-input"
                value={draft.quote}
                onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
              />
            </FormGroup>

            <PageMediaManager
              media={draft.media || []}
              onChange={(nextMedia) => setDraft({ ...draft, media: nextMedia })}
              title="Purpose & Vision Photos & Videos"
            />
          </ModalBody>
          <ModalFooter style={{ justifyContent: 'space-between' }}>
            <Button type="button" color="secondary" outline onClick={handleResetDraft} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <LuRotateCcw size={14} /> Reset Default
            </Button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Button type="button" color="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
              <Button type="submit" color="primary" disabled={isSaving} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <LuSave size={14} /> {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </ModalFooter>
        </Form>
      </Modal>
    </div>
  );
};

export default PurposeVision;
