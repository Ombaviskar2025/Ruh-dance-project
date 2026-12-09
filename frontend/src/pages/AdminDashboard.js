import { Nav, NavItem as ReactstrapNavItem, NavLink, TabContent, TabPane, Button, Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input } from 'reactstrap';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  LuLayoutGrid, LuHistory, LuUsers, LuUser, 
  LuListTodo, LuCalendarCheck, LuCreditCard, 
  LuSettings, LuPencil, LuX, LuTrash2, LuUserPlus, LuPlus, LuPlay, LuMenu,
  LuPalette, LuImage, LuRotateCcw, LuCheck, LuBookmark, LuSave, LuSparkles,
  LuCrown, LuUpload, LuEye
} from "react-icons/lu";
import './AdminDashboard.css';

import Events from './Events'; 
import ClassesAdmin from '../components/ClassesAdmin';
import FinanceAdmin from '../components/FinanceAdmin';
import { resolveMediaUrl } from '../utils/media';
import { DEFAULT_PURPOSE_VISION, mergePurposeVision } from '../utils/purposeVisionDefaults';
import {
  DEFAULT_LOGO,
  mergeLogoSettings,
  getLogoBorderRadius,
  getCachedLogoSettings,
  applyLogoSideEffects,
} from '../utils/logoDefaults';
import ReportAdmin from '../components/ReportAdmin';
import MasterPageAdmin from '../components/MasterPageAdmin';
import AboutPageAdmin from '../components/AboutPageAdmin';
import PageMediaManager from '../components/PageMediaManager';
import {
  getCachedMasterPage,
  cacheMasterPage,
  mergeMasterPage
} from '../utils/masterPageDefaults';
import {
  getCachedAboutPage,
  cacheAboutPage,
  mergeAboutPage
} from '../utils/aboutPageDefaults';
import {
  DEFAULT_DMT_PAGE,
  getCachedDmtPage,
  cacheDmtPage,
  mergeDmtPage
} from '../utils/dmtPageDefaults';

const DEFAULT_GALLERY_CATEGORIES = [
  'Dance Videos',
  'Regular Classes',
  'Comp Diaries',
  'Sangeet and Events',
  'Practice/Rehearsal Diaries',
];

const DEFAULT_TYPOGRAPHY = {
  fontDisplay: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  fontSubheading: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
  fontBody: "'DM Sans', 'Inter', system-ui, sans-serif",
  headingStyle: 'normal',
  colorH1: '#E491C9',
  colorH2: '#E491C9',
  colorH3: '#D4A0E8',
  colorH4: '#C8B8F0',
  colorBody: '#E8E0F0',
  colorBodyMuted: '#B3A6C4',
  colorAccent: '#E491C9'
};

const TYPOGRAPHY_PRESETS = [
  {
    name: 'Luxury Serif (Cormorant + DM Sans)',
    typography: {
      fontDisplay: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
      fontSubheading: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
      fontBody: "'DM Sans', 'Inter', system-ui, sans-serif",
      headingStyle: 'normal',
      colorH1: '#E491C9',
      colorH2: '#E491C9',
      colorH3: '#D4A0E8',
      colorH4: '#C8B8F0',
      colorBody: '#E8E0F0',
      colorBodyMuted: '#B3A6C4',
      colorAccent: '#E491C9'
    }
  },
  {
    name: 'Modern Editorial (Playfair + Inter)',
    typography: {
      fontDisplay: "'Playfair Display', Georgia, serif",
      fontSubheading: "'Playfair Display', Georgia, serif",
      fontBody: "'Inter', system-ui, sans-serif",
      headingStyle: 'italic',
      colorH1: '#F4B6DA',
      colorH2: '#E491C9',
      colorH3: '#E0B0FF',
      colorH4: '#D8BFD8',
      colorBody: '#F5F0F6',
      colorBodyMuted: '#C2B6CD',
      colorAccent: '#E491C9'
    }
  },
  {
    name: 'Regal Cinematic (Cinzel + Montserrat)',
    typography: {
      fontDisplay: "'Cinzel', Georgia, serif",
      fontSubheading: "'Montserrat', sans-serif",
      fontBody: "'Montserrat', sans-serif",
      headingStyle: 'normal',
      colorH1: '#FFD700',
      colorH2: '#E9C46A',
      colorH3: '#F4A261',
      colorH4: '#E76F51',
      colorBody: '#FAECEB',
      colorBodyMuted: '#C8B6B6',
      colorAccent: '#E9C46A'
    }
  },
  {
    name: 'Clean Contemporary (Montserrat + Poppins)',
    typography: {
      fontDisplay: "'Montserrat', sans-serif",
      fontSubheading: "'Poppins', sans-serif",
      fontBody: "'Poppins', sans-serif",
      headingStyle: 'normal',
      colorH1: '#E491C9',
      colorH2: '#F1E9E9',
      colorH3: '#D8BFD8',
      colorH4: '#C8B8F0',
      colorBody: '#EDE8F5',
      colorBodyMuted: '#A99DBB',
      colorAccent: '#E491C9'
    }
  },
  {
    name: 'Minimalist Sans (Raleway + Lato)',
    typography: {
      fontDisplay: "'Raleway', sans-serif",
      fontSubheading: "'Lato', sans-serif",
      fontBody: "'Lato', sans-serif",
      headingStyle: 'normal',
      colorH1: '#FFFFFF',
      colorH2: '#E491C9',
      colorH3: '#D4A0E8',
      colorH4: '#C8B8F0',
      colorBody: '#F0ECF4',
      colorBodyMuted: '#9E94A8',
      colorAccent: '#E491C9'
    }
  }
];

const THEME_PRESETS = [
  {
    name: 'Midnight Glow (Default)',
    theme: {
      wine: '#722F37',
      brandPurple: '#982598',
      brandPink: '#E491C9',
      darkNavy: '#15173D',
      deepPurple: '#4B0082',
      lightPurple: '#D8BFD8',
      lightGray: '#F1E9E9'
    }
  },
  {
    name: 'Royal Velvet',
    theme: {
      wine: '#5C0612',
      brandPurple: '#7A1C50',
      brandPink: '#C97A9E',
      darkNavy: '#0F0914',
      deepPurple: '#3B0F2A',
      lightPurple: '#EBCBE3',
      lightGray: '#F5ECEE'
    }
  },
  {
    name: 'Emerald Oasis',
    theme: {
      wine: '#0F5132',
      brandPurple: '#146C43',
      brandPink: '#B7E4C7',
      darkNavy: '#081C15',
      deepPurple: '#1B4332',
      lightPurple: '#D8F3DC',
      lightGray: '#F4FAF6'
    }
  },
  {
    name: 'Classic Crimson',
    theme: {
      wine: '#A30000',
      brandPurple: '#B8860B',
      brandPink: '#E9C46A',
      darkNavy: '#1F1111',
      deepPurple: '#4D1212',
      lightPurple: '#F4A261',
      lightGray: '#FAECEB'
    }
  }
];

const AdminDashboard = () => {
  
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Instructors');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [productions, setProductions] = useState([]);
  const [styles, setStyles] = useState([]);
  const [gurus, setGurus] = useState([]);

  // Gurus Management State
  const [showGuruModal, setShowGuruModal] = useState(false);
  const [editingGuru, setEditingGuru] = useState(null);
  const [guruFormData, setGuruFormData] = useState({ name: '', style: '', description: '', instagram: '' });
  const [newGuruImageFile, setNewGuruImageFile] = useState(null);
  const [isSavingGurusHeader, setIsSavingGurusHeader] = useState(false);
  
  // Production Edit State
  const [editingProd, setEditingProd] = useState(null);
  const [editFormData, setEditFormData] = useState({ title: '', year: '', subtitle: '', description: '', image: '', videoUrl: '' });
  const [newImageFile, setNewImageFile] = useState(null);
  const [editProdVideoFile, setEditProdVideoFile] = useState(null);

  // Production Add State
  const [showAddProdModal, setShowAddProdModal] = useState(false);
  const [newProdFormData, setNewProdFormData] = useState({ title: '', year: '', subtitle: '', description: '', image: '', videoUrl: '' });
  const [addProdImageFile, setAddProdImageFile] = useState(null);
  const [newProdVideoFile, setNewProdVideoFile] = useState(null);

  // Productions Page Header State
  const [productionsPageState, setProductionsPageState] = useState({
    pageTitle: 'Stage Productions',
    pageSubtitle: 'WHERE STORYTELLING MEETS SPECTACLE'
  });
  const [isSavingProdPage, setIsSavingProdPage] = useState(false);

  // DMT Page State
  const [dmtPageState, setDmtPageState] = useState(() => getCachedDmtPage());
  const [isSavingDmtPage, setIsSavingDmtPage] = useState(false);

  // Style State
  const [showStyleModal, setShowStyleModal] = useState(false);
  const [editingStyle, setEditingStyle] = useState(null);
  const [styleFormData, setStyleFormData] = useState({ name: '', description: '', image: '', category: 'Classical', videoUrl: '' });
  const [newStyleImageFile, setNewStyleImageFile] = useState(null);

  // Instructor Add State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newInstructor, setNewInstructor] = useState({
    fullName: '', email: '', password: '', age: '', danceStyle: '', gender: '', phone: '', bio: ''
  });
  const [newInstructorPhoto, setNewInstructorPhoto] = useState(null);
  const [instructorPhotoPreview, setInstructorPhotoPreview] = useState(null);

  // Instructor Edit State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState(null);
  const [editInstructorData, setEditInstructorData] = useState({
    fullName: '', age: '', danceStyle: '', gender: '', phone: '', bio: '', profilePhoto: ''
  });
  const [editInstructorPhoto, setEditInstructorPhoto] = useState(null);

  // Settings State
  const [settings, setSettings] = useState({ homeVideoUrl: '' });
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [newVideoFile, setNewVideoFile] = useState(null);
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);
  const [isSavingSignature, setIsSavingSignature] = useState(false);
  const [signatureUploadProgress, setSignatureUploadProgress] = useState(0);
  const [themeState, setThemeState] = useState({
    wine: '#722F37',
    brandPurple: '#982598',
    brandPink: '#E491C9',
    darkNavy: '#15173D',
    deepPurple: '#4B0082',
    lightPurple: '#D8BFD8',
    lightGray: '#F1E9E9'
  });

  // ---- Typography Customizer State ----
  const [typographyState, setTypographyState] = useState(DEFAULT_TYPOGRAPHY);

  const [savedThemes, setSavedThemes] = useState([]);
  const [previousTheme, setPreviousTheme] = useState(null);
  const [newThemeName, setNewThemeName] = useState('');
  const [isSavingCustomTheme, setIsSavingCustomTheme] = useState(false);
  const [demoViewport, setDemoViewport] = useState('desktop');
  const [selectedColorTarget, setSelectedColorTarget] = useState({
    group: 'theme',
    key: 'darkNavy',
    label: 'Website Background',
    desc: 'Main page, header, footer & modal background'
  });
  const [themeUndoStack, setThemeUndoStack] = useState([]);
  const [purposeVisionState, setPurposeVisionState] = useState(() => {
    try {
      const cached = localStorage.getItem('ruh_purpose_vision');
      return cached ? mergePurposeVision(JSON.parse(cached)) : mergePurposeVision();
    } catch {
      return mergePurposeVision();
    }
  });
  const [isSavingPurposeVision, setIsSavingPurposeVision] = useState(false);
  const [masterPageState, setMasterPageState] = useState(() => getCachedMasterPage());
  const [aboutPageState, setAboutPageState] = useState(() => getCachedAboutPage());

  // Logo & Brand Management State
  const [logoState, setLogoState] = useState(() => getCachedLogoSettings());
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState('');
  const [faviconFile, setFaviconFile] = useState(null);
  const [faviconPreviewUrl, setFaviconPreviewUrl] = useState('');
  const [logoUploadProgress, setLogoUploadProgress] = useState(0);
  const [isSavingLogo, setIsSavingLogo] = useState(false);

    // Gallery State
  const [galleryItems, setGalleryItems] = useState([]);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [editingGalleryItem, setEditingGalleryItem] = useState(null);
  const [galleryFormData, setGalleryFormData] = useState({ title: '', description: '', type: 'photo', category: 'Uncategorized', mediaUrl: '' });
  const [galleryFile, setGalleryFile] = useState(null);
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState('All');
  const [customGalleryCategories, setCustomGalleryCategories] = useState([]);
  const [isAddingCustomCategory, setIsAddingCustomCategory] = useState(false);
  const [newCustomCategory, setNewCustomCategory] = useState('');

  const galleryCategories = useMemo(() => {
    const set = new Set(DEFAULT_GALLERY_CATEGORIES);
    galleryItems.forEach(item => {
      const cat = item.category && item.category.trim();
      if (cat && cat !== 'Uncategorized') set.add(cat);
    });
    customGalleryCategories.forEach(cat => {
      const trimmed = cat && cat.trim();
      if (trimmed && trimmed !== 'Uncategorized') set.add(trimmed);
    });
    return [...Array.from(set), 'Uncategorized'];
  }, [galleryItems, customGalleryCategories]);

  const filteredGalleryItems = useMemo(() => {
    if (galleryCategoryFilter === 'All') return galleryItems;
    return galleryItems.filter(item => (item.category || 'Uncategorized') === galleryCategoryFilter);
  }, [galleryItems, galleryCategoryFilter]);

  // Signatures (Screen photo) State
  const [signatures, setSignatures] = useState([]);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [editingSignature, setEditingSignature] = useState(null);
  const [signatureFormData, setSignatureFormData] = useState({ title: '', description: '', videoUrl: '' });
  const [newSignatureImageFile, setNewSignatureImageFile] = useState(null);
  const [newSignatureVideoFile, setNewSignatureVideoFile] = useState(null);

  const token = localStorage.getItem('token');
  
  const config = useMemo(() => ({
    headers: { Authorization: `Bearer ${token}` }
  }), [token]);

  const handleEditClick = (instructor) => {
    setEditingInstructor(instructor);
    setEditInstructorData({
      fullName: instructor.fullName || instructor.name || '',
      age: instructor.age || '',
      danceStyle: instructor.danceStyle || instructor.expertise || '',
      gender: instructor.gender || '',
      phone: instructor.phone || '',
      bio: instructor.bio || '',
      profilePhoto: instructor.profilePhoto || ''
    });
    setEditInstructorPhoto(null);
    setShowEditModal(true);
  };

  const handleSaveInstructorEdit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('fullName', editInstructorData.fullName);
      formData.append('age', editInstructorData.age);
      formData.append('danceStyle', editInstructorData.danceStyle);
      formData.append('gender', editInstructorData.gender);
      formData.append('phone', editInstructorData.phone);
      formData.append('bio', editInstructorData.bio || '');
      
      if (editInstructorPhoto) {
        formData.append('profilePhoto', editInstructorPhoto);
      } else if (editInstructorData.profilePhoto) {
        formData.append('profilePhotoUrl', editInstructorData.profilePhoto);
      }
      
      await axios.put(`https://ruh-dance-project.onrender.com/api/auth/update-profile/${editingInstructor._id}`, formData, {
        headers: { ...config.headers, 'Content-Type': 'multipart/form-data' }
      });
      
      alert("Instructor updated successfully!");
      setShowEditModal(false);
      setEditingInstructor(null);
      setEditInstructorPhoto(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Server Error");
    }
  };

  const fetchData = useCallback(async () => {
    const [
      instResult,
      studentResult,
      prodResult,
      styleResult,
      guruResult,
      settingsResult,
      galleryResult,
      signatureResult,
    ] = await Promise.allSettled([
      axios.get('https://ruh-dance-project.onrender.com/api/auth/instructors', config),
      axios.get('https://ruh-dance-project.onrender.com/api/auth/students', config),
      axios.get('https://ruh-dance-project.onrender.com/api/productions'),
      axios.get('https://ruh-dance-project.onrender.com/api/styles'),
      axios.get('https://ruh-dance-project.onrender.com/api/gurus'),
      axios.get('https://ruh-dance-project.onrender.com/api/settings?noCache=1'),
      axios.get('https://ruh-dance-project.onrender.com/api/gallery'),
      axios.get('https://ruh-dance-project.onrender.com/api/signatures'),
    ]);

    if (instResult.status === 'fulfilled') {
      const instRes = instResult.value;
      setInstructors(instRes.data.instructors || instRes.data || []);
    }

    if (studentResult.status === 'fulfilled') {
      const studentRes = studentResult.value;
      setStudents(studentRes.data.students || studentRes.data || []);
    }

    if (prodResult.status === 'fulfilled') {
      const prodRes = prodResult.value;
      setProductions(prodRes.data.productions || prodRes.data.data || (Array.isArray(prodRes.data) ? prodRes.data : []));
    }

    if (styleResult.status === 'fulfilled') {
      setStyles(styleResult.value.data.data || []);
    }

    if (guruResult.status === 'fulfilled') {
      setGurus(guruResult.value.data.data || []);
    }

    if (settingsResult.status === 'fulfilled') {
      const settingsRes = settingsResult.value;
      if (settingsRes.data.success) {
        setSettings(settingsRes.data.data);
        setVideoUrlInput(settingsRes.data.data.homeVideoUrl);
        if (settingsRes.data.data.homeVideoUrl) {
          localStorage.setItem('ruh_home_video_url', settingsRes.data.data.homeVideoUrl);
        }
        if (settingsRes.data.data.theme) {
          setThemeState(prev => {
            const merged = { ...prev, ...settingsRes.data.data.theme };
            localStorage.setItem('ruh_theme', JSON.stringify(merged));
            Object.entries(merged).forEach(([k, v]) => {
              const cssVarName = `--${k.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
              document.documentElement.style.setProperty(cssVarName, v);
            });
            return merged;
          });
        }
        if (settingsRes.data.data.purposeVision) {
          const incomingPv = mergePurposeVision(settingsRes.data.data.purposeVision);
          let localPv = null;
          try { localPv = JSON.parse(localStorage.getItem('ruh_purpose_vision') || 'null'); } catch {}
          const mergedPv = {
            ...incomingPv,
            media: incomingPv.media.length > 0 ? incomingPv.media : (Array.isArray(localPv?.media) ? localPv.media : [])
          };
          setPurposeVisionState(mergedPv);
          localStorage.setItem('ruh_purpose_vision', JSON.stringify(mergedPv));
        }
        if (settingsRes.data.data.masterPage) {
          const mergedMp = cacheMasterPage(settingsRes.data.data.masterPage);
          setMasterPageState(mergedMp);
        }
        if (settingsRes.data.data.aboutPage) {
          const incomingAbout = mergeAboutPage(settingsRes.data.data.aboutPage);
          const localAbout = getCachedAboutPage();
          const mergedAbout = cacheAboutPage({
            ...incomingAbout,
            media: incomingAbout.media.length > 0 ? incomingAbout.media : localAbout.media,
            founderMedia: incomingAbout.founderMedia.length > 0 ? incomingAbout.founderMedia : localAbout.founderMedia
          });
          setAboutPageState(mergedAbout);
        }
        if (settingsRes.data.data.dmtPage) {
          const incomingDmt = mergeDmtPage(settingsRes.data.data.dmtPage);
          const localDmt = getCachedDmtPage();
          const mergedDmt = cacheDmtPage({
            ...incomingDmt,
            media: incomingDmt.media.length > 0 ? incomingDmt.media : localDmt.media,
            heroBackgroundUrl: incomingDmt.heroBackgroundUrl || localDmt.heroBackgroundUrl,
            heroBackgroundType: incomingDmt.heroBackgroundUrl ? incomingDmt.heroBackgroundType : localDmt.heroBackgroundType
          });
          setDmtPageState(mergedDmt);
        }
        if (settingsRes.data.data.productionsPage) {
          setProductionsPageState(prev => ({ ...prev, ...settingsRes.data.data.productionsPage }));
        }
        if (settingsRes.data.data.logo) {
          const mergedLogo = applyLogoSideEffects(settingsRes.data.data.logo);
          setLogoState(mergedLogo);
        }
        // Load saved typography settings
        if (settingsRes.data.data.typography) {
          const savedTypo = settingsRes.data.data.typography;
          setTypographyState(prev => ({ ...prev, ...savedTypo }));
          // Apply immediately to live page
          const cssMap = {
            fontDisplay:    '--font-display',
            fontBody:       '--font-body',
            colorH1:        '--typo-h1-fallback',
            colorH2:        '--typo-h2',
            colorH3:        '--typo-h3',
            colorH4:        '--typo-h4',
            colorBody:      '--typo-body',
            colorBodyMuted: '--typo-body-muted',
            colorAccent:    '--typo-accent',
          };
          Object.entries(savedTypo).forEach(([k, v]) => {
            if (cssMap[k]) document.documentElement.style.setProperty(cssMap[k], v);
          });
        }

        // Safely load savedThemes from server and sync with browser localStorage
        const backendSaved = settingsRes.data.data.savedThemes || [];
        let localSaved = [];
        try {
          localSaved = JSON.parse(localStorage.getItem('ruh_saved_themes') || '[]');
        } catch (e) {}

        const themeMap = new Map();
        [...backendSaved, ...localSaved].forEach(t => {
          if (t && t.name && (t.colors || t.wine)) {
            const key = t.id || t.name;
            if (!themeMap.has(key)) {
              themeMap.set(key, {
                id: t.id || ('theme_' + Date.now() + Math.random().toString(36).substr(2, 5)),
                name: t.name,
                colors: t.colors || {
                  wine: t.wine,
                  brandPurple: t.brandPurple,
                  brandPink: t.brandPink,
                  darkNavy: t.darkNavy,
                  deepPurple: t.deepPurple,
                  lightPurple: t.lightPurple,
                  lightGray: t.lightGray
                },
                createdAt: t.createdAt || new Date().toISOString()
              });
            }
          }
        });
        const finalSaved = Array.from(themeMap.values());
        setSavedThemes(finalSaved);
        localStorage.setItem('ruh_saved_themes', JSON.stringify(finalSaved));

        // Load previousTheme from server or localStorage
        let loadedPrev = settingsRes.data.data.previousTheme || null;
        if (!loadedPrev || (!loadedPrev.colors && !loadedPrev.wine)) {
          try {
            loadedPrev = JSON.parse(localStorage.getItem('ruh_previous_theme') || 'null');
          } catch (e) {}
        }
        if (loadedPrev) {
          setPreviousTheme(loadedPrev);
          localStorage.setItem('ruh_previous_theme', JSON.stringify(loadedPrev));
        }
      }
    }

    if (galleryResult.status === 'fulfilled') {
      setGalleryItems(galleryResult.value.data.data || []);
    }

    if (signatureResult.status === 'fulfilled') {
      setSignatures(signatureResult.value.data.data || []);
    }
  }, [config]);

  useEffect(() => {
    if (token) fetchData();
    else navigate('/login');
  }, [token, fetchData, navigate]);

  // --- INSTRUCTOR COMMANDS ---
  const handleAddInstructor = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.entries(newInstructor).forEach(([key, val]) => {
        if (key !== 'profilePhoto') formData.append(key, val);
      });
      if (newInstructorPhoto) {
        formData.append('profilePhoto', newInstructorPhoto);
      } else if (newInstructor.profilePhoto) {
        formData.append('profilePhotoUrl', newInstructor.profilePhoto);
      }
      await axios.post('https://ruh-dance-project.onrender.com/api/auth/admin/add-instructor', formData, {
        headers: { ...config.headers, 'Content-Type': 'multipart/form-data' }
      });
      alert("Instructor added successfully!");
      setShowAddModal(false);
      setNewInstructor({ fullName: '', email: '', password: '', age: '', danceStyle: '', gender: '', phone: '', bio: '' });
      setNewInstructorPhoto(null);
      setInstructorPhotoPreview(null);
      fetchData();
    } catch (err) { alert(err.response?.data?.message || "Server Error"); }
  };

  const handleDeleteInstructor = async (id) => {
    if (window.confirm("Remove instructor?")) {
      try {
        await axios.delete(`https://ruh-dance-project.onrender.com/api/auth/instructor/${id}`, config);
        fetchData();
      } catch (err) { alert("Delete failed"); }
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm("Remove student?")) {
      try {
        await axios.delete(`https://ruh-dance-project.onrender.com/api/auth/student/${id}`, config);
        fetchData();
      } catch (err) { alert("Delete failed"); }
    }
  };

  // --- PRODUCTION COMMANDS ---
  const handleAddProduction = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', newProdFormData.title);
    formData.append('year', newProdFormData.year);
    formData.append('subtitle', newProdFormData.subtitle);
    formData.append('description', newProdFormData.description || '');
    if (addProdImageFile) {
      formData.append('image', addProdImageFile);
    } else if (newProdFormData.image) {
      formData.append('imageUrl', newProdFormData.image);
    }
    if (newProdVideoFile) {
      formData.append('video', newProdVideoFile);
    } else if (newProdFormData.videoUrl) {
      formData.append('videoUrl', newProdFormData.videoUrl);
    }

    try {
      await axios.post('https://ruh-dance-project.onrender.com/api/productions', formData, { headers: { ...config.headers } });
      alert('Production Added!');
      setShowAddProdModal(false);
      setNewProdFormData({ title: '', year: '', subtitle: '', description: '', image: '', videoUrl: '' });
      setAddProdImageFile(null);
      setNewProdVideoFile(null);
      fetchData();
    } catch (err) { alert('Failed to add production'); }
  };

  const handleEditProdClick = (prod) => {
    setEditingProd(prod);
    setEditFormData({
      title: prod.title || '',
      year: prod.year || '',
      subtitle: prod.subtitle || '',
      description: prod.description || '',
      image: prod.image || '',
      videoUrl: prod.videoUrl || ''
    });
    setNewImageFile(null);
    setEditProdVideoFile(null);
  };

  const handleUpdateProduction = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', editFormData.title);
    formData.append('year', editFormData.year);
    formData.append('subtitle', editFormData.subtitle);
    formData.append('description', editFormData.description || '');
    if (newImageFile) {
      formData.append('image', newImageFile);
    } else if (editFormData.image !== undefined) {
      formData.append('imageUrl', editFormData.image);
    }
    if (editProdVideoFile) {
      formData.append('video', editProdVideoFile);
    } else if (editFormData.videoUrl !== undefined) {
      formData.append('videoUrl', editFormData.videoUrl);
    }

    try {
        await axios.put(`https://ruh-dance-project.onrender.com/api/productions/${editingProd._id}`, formData, { headers: { ...config.headers } });
        alert("Update successful!");
        setEditingProd(null);
        fetchData(); 
    } catch (err) { alert("Update failed."); }
  };

  const handleSaveGurusHeader = async (e) => {
    e.preventDefault();
    setIsSavingGurusHeader(true);
    const cleaned = mergeMasterPage(masterPageState);
    try {
      const res = await axios.post(
        'https://ruh-dance-project.onrender.com/api/settings',
        { masterPage: cleaned },
        config
      );
      if (res.data?.success) {
        const cached = cacheMasterPage(cleaned);
        setMasterPageState(cached);
        alert('Gurus section title updated!');
      }
    } catch (err) {
      alert('Failed to update Gurus title: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSavingGurusHeader(false);
    }
  };

  const handleSaveProductionsPageHeader = async (e) => {
    e.preventDefault();
    setIsSavingProdPage(true);
    try {
      const res = await axios.post(
        'https://ruh-dance-project.onrender.com/api/settings',
        { productionsPage: productionsPageState },
        config
      );
      if (res.data?.success) {
        window.dispatchEvent(new CustomEvent('ruh-productions-page-updated', { detail: productionsPageState }));
        alert('Productions page header updated!');
      }
    } catch (err) {
      alert('Failed to update header: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSavingProdPage(false);
    }
  };

  const handleSaveDmtPage = async (e) => {
    e.preventDefault();
    setIsSavingDmtPage(true);
    const cleaned = mergeDmtPage(dmtPageState);
    try {
      const res = await axios.post(
        'https://ruh-dance-project.onrender.com/api/settings',
        { dmtPage: cleaned },
        config
      );
      if (res.data?.success) {
        const cached = cacheDmtPage(cleaned);
        setDmtPageState(cached);
        alert('DMT Page updated on live website!');
      }
    } catch (err) {
      cacheDmtPage(cleaned);
      alert('Saved locally, but server sync failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSavingDmtPage(false);
    }
  };

  const handleDeleteProduction = async (id) => {
    if (window.confirm("Delete this production?")) {
      try {
        await axios.delete(`https://ruh-dance-project.onrender.com/api/productions/${id}`, config);
        fetchData();
      } catch (err) { alert("Delete failed"); }
    }
  };

  // --- STYLE COMMANDS ---
  const handleOpenStyleModal = (styleToEdit = null) => {
    if (styleToEdit) {
      setEditingStyle(styleToEdit);
      setStyleFormData({ name: styleToEdit.name, description: styleToEdit.description, image: styleToEdit.image, category: styleToEdit.category || 'Classical', videoUrl: styleToEdit.videoUrl || '' });
    } else {
      setEditingStyle(null);
      setStyleFormData({ name: '', description: '', image: '', category: 'Classical', videoUrl: '' });
    }
    setNewStyleImageFile(null);
    setShowStyleModal(true);
  };

  const handleSaveStyle = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', styleFormData.name);
    formData.append('description', styleFormData.description);
    formData.append('category', styleFormData.category);
    formData.append('videoUrl', styleFormData.videoUrl);
    if (newStyleImageFile) {
      formData.append('image', newStyleImageFile);
    } else if (styleFormData.image) {
      formData.append('imageUrl', styleFormData.image);
    }

    try {
      if (editingStyle) {
        await axios.put(`https://ruh-dance-project.onrender.com/api/styles/${editingStyle._id}`, formData, { headers: { ...config.headers } });
        alert('Style Updated!');
      } else {
        await axios.post('https://ruh-dance-project.onrender.com/api/styles', formData, { headers: { ...config.headers } });
        alert('Style Added!');
      }
      setShowStyleModal(false);
    } catch (err) { 
        console.error(err);
        alert(err.response?.data?.message || err.message || 'Failed to save style'); 
    }
  };

  const handleDeleteStyle = async (id) => {
    if (window.confirm("Delete this dance style?")) {
      try {
        await axios.delete(`https://ruh-dance-project.onrender.com/api/styles/${id}`, config);
        fetchData();
      } catch (err) { alert("Delete failed"); }
    }
  };

  // --- GURU COMMANDS ---
  const handleOpenGuruModal = (guruToEdit = null) => {
    if (guruToEdit) {
      setEditingGuru(guruToEdit);
      setGuruFormData({ 
        name: guruToEdit.name, 
        style: guruToEdit.style, 
        description: guruToEdit.description, 
        instagram: guruToEdit.instagram || '',
        image: guruToEdit.image || ''
      });
    } else {
      setEditingGuru(null);
      setGuruFormData({ name: '', style: '', description: '', instagram: '', image: '' });
    }
    setNewGuruImageFile(null);
    setShowGuruModal(true);
  };

  const handleSaveGuru = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', guruFormData.name);
    formData.append('style', guruFormData.style);
    formData.append('description', guruFormData.description);
    formData.append('instagram', guruFormData.instagram);
    if (newGuruImageFile) {
      formData.append('image', newGuruImageFile);
    } else if (guruFormData.image) {
      formData.append('imageUrl', guruFormData.image);
    }

    try {
      if (editingGuru) {
        await axios.put(`https://ruh-dance-project.onrender.com/api/gurus/${editingGuru._id}`, formData, { headers: { ...config.headers } });
        alert('Guru Updated!');
      } else {
        await axios.post('https://ruh-dance-project.onrender.com/api/gurus', formData, { headers: { ...config.headers } });
        alert('Guru Added!');
      }
      setShowGuruModal(false);
      fetchData();
    } catch (err) { 
        console.error(err);
        alert(err.response?.data?.message || err.message || 'Failed to save guru'); 
    }
  };

  const handleDeleteGuru = async (id) => {
    if (window.confirm("Delete this Guru from the system?")) {
      try {
        await axios.delete(`https://ruh-dance-project.onrender.com/api/gurus/${id}`, config);
        fetchData();
      } catch (err) { alert("Delete failed"); }
    }
  };

  // --- GALLERY COMMANDS ---
  const handleOpenGalleryModal = (item = null) => {
    if (item) {
      setEditingGalleryItem(item);
      setGalleryFormData({
        title: item.title,
        description: item.description || '',
        type: item.type || 'photo',
        category: item.category || 'Uncategorized',
        mediaUrl: item.mediaUrl
      });
    } else {
      setEditingGalleryItem(null);
      setGalleryFormData({ title: '', description: '', type: 'photo', category: 'Uncategorized', mediaUrl: '' });
    }
    setIsAddingCustomCategory(false);
    setNewCustomCategory('');
    setGalleryFile(null);
    setShowGalleryModal(true);
  };

  const handleSaveGallery = async (e) => {
    e.preventDefault();

    let resolvedCategory = galleryFormData.category || 'Uncategorized';
    if (isAddingCustomCategory) {
      const trimmed = newCustomCategory.trim();
      if (!trimmed) {
        return alert('Please enter a custom category name or cancel adding a new category.');
      }
      resolvedCategory = trimmed;
      if (!galleryCategories.includes(trimmed)) {
        setCustomGalleryCategories(prev => [...prev, trimmed]);
      }
    }

    // Validate: must have either a file or a URL
    if (!galleryFile && !galleryFormData.mediaUrl.trim()) {
      return alert('Please either upload a file OR provide a direct media URL.');
    }

    const formData = new FormData();
    formData.append('title', galleryFormData.title);
    formData.append('description', galleryFormData.description);
    formData.append('type', galleryFormData.type);
    formData.append('category', resolvedCategory);

    if (galleryFile) {
      // File takes priority — upload it, backend will set the Cloudinary URL
      formData.append('media', galleryFile);
    } else {
      // No file — send the URL directly
      formData.append('mediaUrl', galleryFormData.mediaUrl.trim());
    }

    try {
      let response;
      if (editingGalleryItem) {
        response = await axios.put(`https://ruh-dance-project.onrender.com/api/gallery/${editingGalleryItem._id}`, formData, { 
          headers: { ...config.headers }
        });
        const updatedItem = response.data?.data;
        if (updatedItem && updatedItem.category === undefined) {
          alert('Gallery item saved, but the backend server did not return a category. Please redeploy the Backend service on Render.');
        } else {
          alert('Gallery Item Updated!');
        }
      } else {
        response = await axios.post('https://ruh-dance-project.onrender.com/api/gallery', formData, { 
          headers: { ...config.headers }
        });
        const createdItem = response.data?.data;
        if (createdItem && createdItem.category === undefined) {
          alert('Gallery item added, but the backend server did not return a category. Please redeploy the Backend service on Render.');
        } else {
          alert('Gallery Item Added!');
        }
      }
      setShowGalleryModal(false);
      fetchData();
    } catch (err) {
      console.error('Gallery save error details:', err.response?.data || err);
      const errorMsg = err.response?.data?.message || (typeof err.response?.data === 'string' ? err.response.data.replace(/<[^>]+>/g, ' ').trim() : null) || err.message || 'Unknown error';
      alert(`Failed to save gallery item: ${errorMsg}`);
    }
  };

  const handleDeleteGalleryItem = async (id) => {
    if (window.confirm("Delete this gallery item?")) {
      try {
        await axios.delete(`https://ruh-dance-project.onrender.com/api/gallery/${id}`, config);
        fetchData();
      } catch (err) { alert("Delete failed"); }
    }
  };

  // --- SETTINGS COMMANDS ---
  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    setIsUpdatingSettings(true);
    setVideoUploadProgress(0);
    const formData = new FormData();
    if (newVideoFile) {
      formData.append('homeVideoUrl', newVideoFile);
    } else {
      formData.append('homeVideoUrl', videoUrlInput);
    }

    try {
      const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings', formData, {
        headers: { 
          ...config.headers 
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setVideoUploadProgress(pct);
          }
        }
      });
      if (res.data.success) {
        alert("Settings updated successfully!");
        setSettings(res.data.data);
        if (res.data.data.homeVideoUrl) {
          localStorage.setItem('ruh_home_video_url', res.data.data.homeVideoUrl);
        }
        setNewVideoFile(null);
        fetchData();
      }
    } catch (err) {
      alert('Failed to update settings: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUpdatingSettings(false);
      setVideoUploadProgress(0);
    }
  };

  // --- THEME MANAGEMENT & CUSTOMIZER COMMANDS ---
  const isThemeActive = useCallback((colors) => {
    if (!colors) return false;
    const c = colors.colors || colors;
    const keys = ['wine', 'brandPurple', 'brandPink', 'darkNavy', 'deepPurple', 'lightPurple', 'lightGray'];
    return keys.every(key => (c[key] || '').toLowerCase() === (themeState[key] || '').toLowerCase());
  }, [themeState]);

  const pushThemeUndo = useCallback((nextTheme, nextTypo) => {
    setThemeUndoStack(stack => [...stack.slice(-29), { theme: nextTheme, typography: nextTypo }]);
  }, []);

  const handleUndoThemeEdit = () => {
    if (themeUndoStack.length === 0) return;
    const prev = themeUndoStack[themeUndoStack.length - 1];
    setThemeUndoStack(stack => stack.slice(0, -1));
    if (prev.theme) {
      setThemeState(prev.theme);
      localStorage.setItem('ruh_theme', JSON.stringify(prev.theme));
      Object.entries(prev.theme).forEach(([k, val]) => {
        const cssVarName = `--${k.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        document.documentElement.style.setProperty(cssVarName, val);
      });
    }
    if (prev.typography) {
      setTypographyState(prev.typography);
      localStorage.setItem('ruh_typography', JSON.stringify(prev.typography));
      window.dispatchEvent(new CustomEvent('ruh-theme-updated', { detail: { theme: prev.theme, typography: prev.typography } }));
    }
  };

  const isValidHex = (val) => /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test((val || '').trim());

  const handleColorChange = (key, value) => {
    pushThemeUndo({ ...themeState }, { ...typographyState });
    setThemeState(prev => {
      const updated = { ...prev, [key]: value };
      if (isValidHex(value)) {
        localStorage.setItem('ruh_theme', JSON.stringify(updated));
        const cssVarName = `--${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        document.documentElement.style.setProperty(cssVarName, value);
        window.dispatchEvent(new CustomEvent('ruh-theme-updated', { detail: { theme: updated, typography: typographyState } }));
      }
      return updated;
    });
  };

  // Generate true RGB tints & shades from the exact picked HEX color (no hue distortion)
  const handleQuickFullTheme = (hex) => {
    if (!isValidHex(hex)) return;
    pushThemeUndo({ ...themeState }, { ...typographyState });
    let clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map(c => c + c).join('');
    }
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);

    const mixHex = (tr, tg, tb, weight) => {
      const rr = Math.round(r * (1 - weight) + tr * weight);
      const gg = Math.round(g * (1 - weight) + tg * weight);
      const bb = Math.round(b * (1 - weight) + tb * weight);
      return `#${[rr, gg, bb].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
    };

    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const isLightBase = luminance > 0.62;

    const fullTheme = isLightBase
      ? {
          darkNavy: `#${clean}`,
          deepPurple: mixHex(0, 0, 0, 0.14),
          wine: mixHex(0, 0, 0, 0.42),
          brandPurple: mixHex(0, 0, 0, 0.28),
          brandPink: mixHex(0, 0, 0, 0.52),
          lightPurple: mixHex(255, 255, 255, 0.35),
          lightGray: '#1e1b2e'
        }
      : {
          darkNavy: mixHex(0, 0, 0, 0.55),
          deepPurple: mixHex(0, 0, 0, 0.28),
          wine: mixHex(0, 0, 0, 0.12),
          brandPurple: `#${clean}`,
          brandPink: mixHex(255, 255, 255, 0.45),
          lightPurple: mixHex(255, 255, 255, 0.68),
          lightGray: '#F1E9E9'
        };

    setThemeState(fullTheme);
    localStorage.setItem('ruh_theme', JSON.stringify(fullTheme));
    Object.entries(fullTheme).forEach(([k, val]) => {
      const cssVarName = `--${k.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      document.documentElement.style.setProperty(cssVarName, val);
    });
    window.dispatchEvent(new CustomEvent('ruh-theme-updated', { detail: { theme: fullTheme, typography: typographyState } }));
  };

  // ---- Typography real-time preview ----
    const FONT_DISPLAY_OPTIONS = [
    { label: 'Cormorant Garamond (Graceful Luxury Serif)', value: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" },
    { label: 'Playfair Display (Classic Editorial Serif)', value: "'Playfair Display', Georgia, serif" },
    { label: 'Cinzel (Regal Cinematic Serif)', value: "'Cinzel', Georgia, serif" },
    { label: 'Montserrat (Bold Modern Clean)', value: "'Montserrat', sans-serif" },
    { label: 'Raleway (Geometric Sans)', value: "'Raleway', sans-serif" },
  ];

  const FONT_SUBHEADING_OPTIONS = [
    { label: 'Cormorant Garamond (Serif)', value: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" },
    { label: 'Playfair Display (Serif)', value: "'Playfair Display', Georgia, serif" },
    { label: 'Montserrat (Modern Sans)', value: "'Montserrat', sans-serif" },
    { label: 'Poppins (Geometric Sans)', value: "'Poppins', sans-serif" },
    { label: 'DM Sans (Humanist Sans)', value: "'DM Sans', 'Inter', system-ui, sans-serif" },
  ];

  const FONT_BODY_OPTIONS = [
    { label: 'DM Sans (Ultra-readable Humanist)', value: "'DM Sans', 'Inter', system-ui, sans-serif" },
    { label: 'Inter (Clean High-clarity)', value: "'Inter', system-ui, sans-serif" },
    { label: 'Poppins (Warm Modern Sans)', value: "'Poppins', sans-serif" },
    { label: 'Lato (Balanced Approachable)', value: "'Lato', sans-serif" },
    { label: 'Raleway (Minimalist Clean)', value: "'Raleway', sans-serif" },
  ];

  const handleTypographyChange = (key, value) => {
    pushThemeUndo({ ...themeState }, { ...typographyState });
    setTypographyState(prev => {
      const updated = { ...prev, [key]: value };
      const isColorField = key.startsWith('color');
      if (!isColorField || isValidHex(value)) {
        localStorage.setItem('ruh_typography', JSON.stringify(updated));
        const cssMap = {
          fontDisplay:    '--font-display',
          fontSubheading: '--font-subheading',
          fontBody:       '--font-body',
          colorH1:        '--typo-h1-fallback',
          colorH2:        '--typo-h2',
          colorH3:        '--typo-h3',
          colorH4:        '--typo-h4',
          colorBody:      '--typo-body',
          colorBodyMuted: '--typo-body-muted',
          colorAccent:    '--typo-accent',
        };
        if (cssMap[key]) {
          document.documentElement.style.setProperty(cssMap[key], value);
        }
        if (key === 'fontDisplay') document.documentElement.style.setProperty('--font-display', value);
        if (key === 'fontSubheading') document.documentElement.style.setProperty('--font-subheading', value);
        if (key === 'fontBody') {
          document.documentElement.style.setProperty('--font-body', value);
          document.body.style.fontFamily = value;
        }
        if (key === 'headingStyle') {
          document.documentElement.style.setProperty('--font-style-heading', value);
        }
        window.dispatchEvent(new CustomEvent('ruh-theme-updated', { detail: { theme: themeState, typography: updated } }));
      }
      return updated;
    });
  };

  const handleApplyTypographyPreset = (presetTypo) => {
    setTypographyState(presetTypo);
    localStorage.setItem('ruh_typography', JSON.stringify(presetTypo));
    Object.entries(presetTypo).forEach(([k, v]) => {
      handleTypographyChange(k, v);
    });
  };


  // 1. Save Theme: Save current palette into Saved Themes list
  const handleSaveCurrentTheme = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const name = newThemeName.trim() || `My Theme #${savedThemes.length + 1}`;

    const newThemeObj = {
      id: 'theme_' + Date.now(),
      name,
      colors: { ...themeState },
      createdAt: new Date().toISOString()
    };

    const updated = [newThemeObj, ...savedThemes.filter(t => t.name.toLowerCase() !== name.toLowerCase())];
    setSavedThemes(updated);
    setNewThemeName('');
    localStorage.setItem('ruh_saved_themes', JSON.stringify(updated));

    setIsSavingCustomTheme(true);
    try {
      const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings', {
        savedThemes: updated
      }, {
        headers: config.headers
      });
      if (res.data.success) {
        setSettings(res.data.data);
      }
      alert(`Theme "${name}" saved successfully to Saved Themes!`);
    } catch (err) {
      console.warn("Backend save failed, saved locally:", err);
      alert(`Theme "${name}" saved to your browser!`);
    } finally {
      setIsSavingCustomTheme(false);
    }
  };

  // 2. Apply Theme: Switch between saved themes or presets (auto-saves previousTheme)
  const handleApplyTheme = async (themeTarget, themeName) => {
    const colorsToApply = themeTarget.colors || themeTarget;
    if (!colorsToApply) return;

    // Automatically snapshot current active theme so user can switch back anytime
    const currentThemeSnapshot = {
      name: 'Previous Palette (' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ')',
      colors: { ...themeState },
      savedAt: new Date().toISOString()
    };

    setPreviousTheme(currentThemeSnapshot);
    localStorage.setItem('ruh_previous_theme', JSON.stringify(currentThemeSnapshot));

    // Instantly update UI and active CSS variables
    setThemeState(colorsToApply);
    Object.entries(colorsToApply).forEach(([key, val]) => {
      const cssVarName = `--${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      document.documentElement.style.setProperty(cssVarName, val);
    });

    // Save active theme & previousTheme to backend
    try {
      const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings', {
        theme: colorsToApply,
        previousTheme: currentThemeSnapshot
      }, {
        headers: config.headers
      });
      if (res.data.success) {
        setSettings(res.data.data);
      }
      alert(`Theme "${themeName || 'Selected'}" applied successfully!\nYour previous theme has been saved and can be restored anytime.`);
    } catch (err) {
      console.warn("Applied locally, backend sync note:", err);
      alert(`Theme "${themeName || 'Selected'}" applied to preview! Previous theme preserved.`);
    }
  };

  // 3. Delete Theme: Remove theme from Saved Themes
  const handleDeleteTheme = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete the saved theme "${name}"?`)) {
      return;
    }

    const updated = savedThemes.filter(t => t.id !== id);
    setSavedThemes(updated);
    localStorage.setItem('ruh_saved_themes', JSON.stringify(updated));

    try {
      const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings', {
        savedThemes: updated
      }, {
        headers: config.headers
      });
      if (res.data.success) {
        setSettings(res.data.data);
      }
      alert(`Theme "${name}" deleted successfully.`);
    } catch (err) {
      console.warn("Backend sync failed on delete, updated locally:", err);
      alert(`Theme "${name}" deleted.`);
    }
  };

  // 4. Restore Previous Theme: Revert to the palette active prior to latest switch
  const handleRestorePreviousTheme = async () => {
    let prev = previousTheme;
    if (!prev || (!prev.colors && !prev.wine)) {
      try {
        prev = JSON.parse(localStorage.getItem('ruh_previous_theme') || 'null');
      } catch (e) {}
    }

    if (!prev || (!prev.colors && !prev.wine)) {
      alert("No previous theme found to restore yet.\nWhen you apply a new theme or preset, your previous theme is automatically captured here.");
      return;
    }

    const prevColors = prev.colors || prev;

    // Snapshot current as the new previous for undo flexibility
    const currentSnapshot = {
      name: 'Theme before restore',
      colors: { ...themeState },
      savedAt: new Date().toISOString()
    };

    setPreviousTheme(currentSnapshot);
    localStorage.setItem('ruh_previous_theme', JSON.stringify(currentSnapshot));

    setThemeState(prevColors);
    Object.entries(prevColors).forEach(([key, val]) => {
      const cssVarName = `--${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
      document.documentElement.style.setProperty(cssVarName, val);
    });
    if (prev.typography) {
      handleApplyTypographyPreset(prev.typography);
    }

    try {
      const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings', {
        theme: prevColors,
        previousTheme: currentSnapshot
      }, {
        headers: config.headers
      });
      if (res.data.success) {
        setSettings(res.data.data);
      }
      alert("Previous theme restored successfully!");
    } catch (err) {
      alert("Previous theme restored to current preview!");
    }
  };

    // 5. Save Website Theme: Save current customized colors & typography to live website
  const handleSaveTheme = async (e) => {
    e.preventDefault();
    setIsUpdatingSettings(true);

    const prevToSave = {
      name: 'Palette before update (' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ')',
      colors: { ...(settings.theme || themeState) },
      typography: { ...(settings.typography || typographyState) },
      savedAt: new Date().toISOString()
    };
    setPreviousTheme(prevToSave);
    localStorage.setItem('ruh_previous_theme', JSON.stringify(prevToSave));
    localStorage.setItem('ruh_theme', JSON.stringify(themeState));
    localStorage.setItem('ruh_typography', JSON.stringify(typographyState));

    try {
      const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings', { 
        theme: themeState,
        typography: typographyState,
        previousTheme: prevToSave
      }, { 
        headers: config.headers
      });
      if (res.data.success) {
        Object.entries(themeState).forEach(([k, val]) => {
          const cssVarName = `--${k.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
          document.documentElement.style.setProperty(cssVarName, val);
        });
        window.dispatchEvent(new CustomEvent('ruh-theme-updated', { detail: { theme: themeState, typography: typographyState } }));
        setSettings(res.data.data);
        alert("Color theme & typography saved successfully to live website!");
      }
    } catch (err) {
      alert("Failed to save to cloud server, but settings are preserved in your browser!");
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  // Revert to default preset
  const handleRevertTheme = () => {
    if (window.confirm("Reset colors and typography to Default preset?")) {
      handleApplyTheme(THEME_PRESETS[0].theme, THEME_PRESETS[0].name);
      handleApplyTypographyPreset(DEFAULT_TYPOGRAPHY);
    }
  };

  // --- SIGNATURE (Screen photo) COMMANDS ---
  const handleOpenSignatureModal = (sig = null) => {
    if (sig) {
      setEditingSignature(sig);
      setSignatureFormData({ title: sig.title, description: sig.description, videoUrl: sig.videoUrl || '', imageUrl: sig.image || '' });
    } else {
      setEditingSignature(null);
      setSignatureFormData({ title: '', description: '', videoUrl: '', imageUrl: '' });
    }
    setNewSignatureImageFile(null);
    setNewSignatureVideoFile(null);
    setShowSignatureModal(true);
  };

  const handleSaveSignature = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', signatureFormData.title);
    formData.append('description', signatureFormData.description);
    
    // Image: prefer file, fallback to URL
    if (newSignatureImageFile) {
      formData.append('image', newSignatureImageFile);
    } else if (signatureFormData.imageUrl) {
      formData.append('imageUrl', signatureFormData.imageUrl);
    }
    
    // Video: prefer file, fallback to URL
    if (newSignatureVideoFile) {
      formData.append('videoUrl', newSignatureVideoFile);
    } else if (signatureFormData.videoUrl) {
      formData.append('videoUrl', signatureFormData.videoUrl);
    }

    setIsSavingSignature(true);
    setSignatureUploadProgress(0);
    const uploadConfig = {
      headers: { ...config.headers },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setSignatureUploadProgress(pct);
        }
      }
    };

    try {
      if (editingSignature) {
        await axios.put(`https://ruh-dance-project.onrender.com/api/signatures/${editingSignature._id}`, formData, uploadConfig);
        alert('Performance Updated!');
      } else {
        const hasImage = newSignatureImageFile || signatureFormData.imageUrl;
        const hasVideo = newSignatureVideoFile || signatureFormData.videoUrl;
        if (!hasImage && !hasVideo) {
          return alert('Please upload at least an image or a video (file or URL) for the new performance.');
        }
        await axios.post('https://ruh-dance-project.onrender.com/api/signatures', formData, uploadConfig);
        alert('Performance Added!');
      }
      setShowSignatureModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save performance');
    } finally {
      setIsSavingSignature(false);
      setSignatureUploadProgress(0);
    }
  };

  const handleDeleteSignature = async (id) => {
    if (window.confirm("Delete this signature photo?")) {
      try {
        await axios.delete(`https://ruh-dance-project.onrender.com/api/signatures/${id}`, config);
        fetchData();
      } catch (err) { alert("Delete failed"); }
    }
  };

  // ---- Purpose & Vision handlers ----
  const handlePurposeVisionPointChange = (sectionKey, index, field, value) => {
    setPurposeVisionState(prev => ({
      ...prev,
      [sectionKey]: prev[sectionKey].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleAddPurposeVisionPoint = (sectionKey) => {
    setPurposeVisionState(prev => ({
      ...prev,
      [sectionKey]: [...prev[sectionKey], { title: '', description: '' }]
    }));
  };

  const handleRemovePurposeVisionPoint = (sectionKey, index) => {
    setPurposeVisionState(prev => ({
      ...prev,
      [sectionKey]: prev[sectionKey].filter((_, idx) => idx !== index)
    }));
  };

  const handleSavePurposeVision = async (e) => {
    e.preventDefault();
    setIsSavingPurposeVision(true);
    const cleaned = mergePurposeVision({
      ...purposeVisionState,
      purposePoints: purposeVisionState.purposePoints.filter(p => p.title.trim() || p.description.trim()),
      visionPoints: purposeVisionState.visionPoints.filter(p => p.title.trim() || p.description.trim())
    });
    try {
      const res = await axios.post(
        'https://ruh-dance-project.onrender.com/api/settings',
        { purposeVision: cleaned },
        config
      );
      if (res.data?.success) {
        setPurposeVisionState(cleaned);
        localStorage.setItem('ruh_purpose_vision', JSON.stringify(cleaned));
        alert('Purpose & Vision updated on live website!');
      }
    } catch (err) {
      setPurposeVisionState(cleaned);
      localStorage.setItem('ruh_purpose_vision', JSON.stringify(cleaned));
      alert('Saved locally, but server sync failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSavingPurposeVision(false);
    }
  };

  const handleResetPurposeVision = async () => {
    if (!window.confirm('Reset Purpose & Vision content back to defaults?')) return;
    const defaults = mergePurposeVision(DEFAULT_PURPOSE_VISION);
    setPurposeVisionState(defaults);
    localStorage.setItem('ruh_purpose_vision', JSON.stringify(defaults));
    try {
      await axios.post('https://ruh-dance-project.onrender.com/api/settings', { purposeVision: defaults }, config);
      alert('Purpose & Vision reset to defaults!');
    } catch (err) {
      alert('Reset locally.');
    }
  };

  // ---- Logo & Brand Management handlers ----
  const handleLogoFileSelect = (file) => {
    if (!file) return;
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => setLogoPreviewUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleFaviconFileSelect = (file) => {
    if (!file) return;
    setFaviconFile(file);
    const reader = new FileReader();
    reader.onload = () => setFaviconPreviewUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveLogo = async (e) => {
    e.preventDefault();
    setIsSavingLogo(true);
    setLogoUploadProgress(0);
    const cleaned = mergeLogoSettings(logoState);

    try {
      const formData = new FormData();
      formData.append('logo', JSON.stringify(cleaned));
      if (logoFile) {
        formData.append('logoFile', logoFile);
      }
      if (faviconFile) {
        formData.append('faviconFile', faviconFile);
      }

      const res = await axios.post(
        'https://ruh-dance-project.onrender.com/api/settings',
        formData,
        {
          headers: { ...config.headers },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              setLogoUploadProgress(pct);
            }
          },
        }
      );

      if (res.data?.success) {
        const updatedLogo = applyLogoSideEffects(res.data.data?.logo || cleaned);
        setLogoState(updatedLogo);
        setSettings((prev) => ({ ...prev, logo: updatedLogo }));
        setLogoFile(null);
        setLogoPreviewUrl('');
        setFaviconFile(null);
        setFaviconPreviewUrl('');
        alert('Logo settings updated on live website!');
      }
    } catch (err) {
      applyLogoSideEffects(cleaned);
      alert('Failed to save logo settings: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSavingLogo(false);
      setLogoUploadProgress(0);
    }
  };

  const handleResetLogo = async () => {
    if (!window.confirm('Reset Logo & Brand settings back to defaults?')) return;
    const defaults = { ...DEFAULT_LOGO };
    setLogoState(defaults);
    setLogoFile(null);
    setLogoPreviewUrl('');
    setFaviconFile(null);
    setFaviconPreviewUrl('');
    applyLogoSideEffects(defaults);
    try {
      await axios.post('https://ruh-dance-project.onrender.com/api/settings', { logo: defaults }, config);
      alert('Logo reset to default!');
    } catch (err) {
      alert('Logo reset locally.');
    }
  };


  const SidebarItem = ({ Icon, label, isActive, onClick }) => (
    <div className={`nav-item ${isActive ? 'active' : ''}`} onClick={onClick}>
      <Icon className="nav-icon" /> {label}
    </div>
  );

  return (
    <div className="admin-dashboard-page">
      {/* Mobile Sidebar Backdrop Overlay */}
      <div 
        className={`admin-sidebar-backdrop ${isSidebarOpen ? 'active' : ''}`} 
        onClick={() => setIsSidebarOpen(false)} 
      />

      <div className="admin-container">
        <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {logoState.showInAdminSidebar && logoState.url ? (
                <img
                  src={resolveMediaUrl(logoPreviewUrl || logoState.url)}
                  alt={logoState.altText || 'RUH Logo'}
                  style={{
                    width: '40px',
                    height: '40px',
                    objectFit: logoState.objectFit || 'cover',
                    borderRadius: getLogoBorderRadius(logoState),
                    border: '1px solid rgba(228, 145, 201, 0.35)',
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div className="ru-logo-placeholder">RU</div>
              )}
              <div>
                <h2 style={{ color: 'var(--typo-h2, var(--brand-pink))', fontFamily: 'var(--font-display)', margin: 0, fontSize: '18px', fontWeight: '800' }}>
                  {logoState.brandName || 'RUH'}
                </h2>
                <p style={{ margin: 0, fontSize: '10px', letterSpacing: '2px', color: 'var(--typo-body-muted, rgba(255,255,255,0.6))', textTransform: 'uppercase' }}>
                  {logoState.brandSubtext || 'DANCE STUDIO'}
                </p>
              </div>
            </div>
            {/* Close button for mobile */}
            <button className="admin-sidebar-close-btn" onClick={() => setIsSidebarOpen(false)} aria-label="Close menu">
              <LuX size={24} />
            </button>
          </div>
          <nav className="nav-menu">
            <SidebarItem Icon={LuLayoutGrid} label="Overview" isActive={activeTab === 'Overview'} onClick={() => { setActiveTab('Overview'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuHistory} label="Productions" isActive={activeTab === 'Productions'} onClick={() => { setActiveTab('Productions'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuLayoutGrid} label="Dance Styles" isActive={activeTab === 'Dance Styles'} onClick={() => { setActiveTab('Dance Styles'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuUsers} label="Students" isActive={activeTab === 'Students'} onClick={() => { setActiveTab('Students'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuUser} label="Instructors" isActive={activeTab === 'Instructors'} onClick={() => { setActiveTab('Instructors'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuUser} label="Gurus" isActive={activeTab === 'Gurus'} onClick={() => { setActiveTab('Gurus'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuListTodo} label="Classes" isActive={activeTab === 'Classes'} onClick={() => { setActiveTab('Classes'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuLayoutGrid} label="Gallery" isActive={activeTab === 'Gallery'} onClick={() => { setActiveTab('Gallery'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuListTodo} label="Report" isActive={activeTab === 'Report'} onClick={() => { setActiveTab('Report'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuCalendarCheck} label="Events" isActive={activeTab === 'Events'} onClick={() => { setActiveTab('Events'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuCreditCard} label="Finance" isActive={activeTab === 'Finance'} onClick={() => { setActiveTab('Finance'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuImage} label="Background Photos & Video" isActive={activeTab === 'Background Photos & Video'} onClick={() => { setActiveTab('Background Photos & Video'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuCrown} label="Logo" isActive={activeTab === 'Logo'} onClick={() => { setActiveTab('Logo'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuSparkles} label="Purpose & Vision" isActive={activeTab === 'Purpose & Vision'} onClick={() => { setActiveTab('Purpose & Vision'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuBookmark} label="About" isActive={activeTab === 'About'} onClick={() => { setActiveTab('About'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuImage} label="DMT Page" isActive={activeTab === 'DMT Page'} onClick={() => { setActiveTab('DMT Page'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuEye} label="Master Page" isActive={activeTab === 'Master Page'} onClick={() => { setActiveTab('Master Page'); setIsSidebarOpen(false); }} />
            <SidebarItem Icon={LuPalette} label="Theme" isActive={activeTab === 'Theme'} onClick={() => { setActiveTab('Theme'); setIsSidebarOpen(false); }} />
          </nav>
        </aside>

        <main className="main-content">
          <div className="admin-mobile-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button className="admin-hamburger" onClick={() => setIsSidebarOpen(true)} aria-label="Open sidebar">
                <LuMenu size={24} />
              </button>
              {logoState.showInAdminSidebar && logoState.url ? (
                <img
                  src={resolveMediaUrl(logoPreviewUrl || logoState.url)}
                  alt={logoState.altText || 'RUH Logo'}
                  style={{
                    width: '32px',
                    height: '32px',
                    objectFit: logoState.objectFit || 'cover',
                    borderRadius: getLogoBorderRadius(logoState),
                    border: '1px solid rgba(228, 145, 201, 0.35)',
                  }}
                />
              ) : (
                <div className="ru-logo-placeholder" style={{ width: 32, height: 32, fontSize: 13, marginRight: 0 }}>RU</div>
              )}
              <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>Admin Dashboard</h2>
            </div>
          </div>

          {activeTab === 'Overview' && (
            <div className="admin-content-main fade-in">
              <header className="dashboard-header desktop-only-flex">
                <h2>Admin Control Panel <span style={{ fontSize: '12px', opacity: 0.6 }}>(v3.2)</span></h2>
                <div style={{ fontSize: '12px', color: 'var(--brand-pink)', fontWeight: 600 }}>Cloud Storage Active</div>
              </header>

              <div className="stats-row-container" style={{ marginBottom: '30px' }}>
                <div className="stat-card-item"><h3>TOTAL STUDENTS</h3><p>{students.length}</p></div>
                <div className="stat-card-item"><h3>INSTRUCTORS</h3><p>{instructors.length}</p></div>
                <div className="stat-card-item"><h3>PRODUCTIONS</h3><p>{productions.length}</p></div>
              </div>

             <section className="management-card-full" style={{padding: '40px', textAlign: 'center'}}>
                <h2 style={{color: 'var(--brand-pink)'}}>Welcome to Ruh Dance Studio Admin</h2>
                <p style={{color: 'rgba(255,255,255,0.6)', marginTop: '10px'}}>Use the sidebar to manage your website content, students, and media.</p>
             </section>
          </div>
        )}        {activeTab === 'Gallery' && (
          <div className="admin-content-main">
            <section className="management-card-full">
              <div className="section-header-flex" style={{ padding: '20px 25px', gap: '12px', flexWrap: 'wrap' }}>
                <h3>Gallery Management</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <select
                    className="modal-form-input"
                    style={{ width: 'auto', minWidth: '190px', padding: '8px 12px' }}
                    value={galleryCategoryFilter}
                    onChange={(e) => setGalleryCategoryFilter(e.target.value)}
                    aria-label="Filter gallery by category"
                  >
                    <option value="All">All Categories ({galleryItems.length})</option>
                    {galleryCategories.map(cat => {
                      const count = galleryItems.filter(item => (item.category || 'Uncategorized') === cat).length;
                      return (
                        <option key={cat} value={cat}>
                          {cat} ({count})
                        </option>
                      );
                    })}
                  </select>
                  <button className="add-btn" onClick={() => handleOpenGalleryModal(null)}><LuPlus /> Add Media</button>
                </div>
              </div>
              <table className="management-table">
                <thead>
                  <tr><th>Type</th><th>Preview</th><th>Title</th><th>Category</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {filteredGalleryItems.length > 0 ? filteredGalleryItems.map(item => (
                    <tr key={item._id}>
                      <td style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>{item.type}</td>
                      <td>
                        {item.type === 'video' ? (
                          <div style={{width: '60px', height: '40px', background:'#333', display:'flex', alignItems:'center', justifyContent:'center', borderRadius:'4px'}}>??</div>
                        ) : (
                          <img src={resolveMediaUrl(item.mediaUrl)} alt={item.title} style={{width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px'}} />
                        )}
                      </td>
                      <td>{item.title}</td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          background: 'rgba(228, 145, 201, 0.14)',
                          color: '#E491C9',
                          border: '1px solid rgba(228, 145, 201, 0.3)',
                          whiteSpace: 'nowrap'
                        }}>
                          {item.category || 'Uncategorized'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions-group">
                          <button className="table-action-btn edit-btn" title="Edit" onClick={() => handleOpenGalleryModal(item)} aria-label="Edit item">
                            <LuPencil size={15} />
                          </button>
                          <button className="table-action-btn delete-btn" title="Delete" onClick={() => handleDeleteGalleryItem(item._id)} aria-label="Delete item">
                            <LuTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="5" style={{textAlign:'center'}}>No gallery items found</td></tr>}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {activeTab === 'Report' && (
          <div className="admin-content-main fade-in">
            <ReportAdmin />
          </div>
        )}

        {activeTab === 'Events' && (
          <div className="admin-content-main fade-in">
            <Events isAdmin={true} fetchData={fetchData} />
          </div>
        )}

        {activeTab === 'Classes' && (
          <div className="admin-content-main fade-in">
            <ClassesAdmin />
          </div>
        )}

        {activeTab === 'Finance' && (
          <div className="admin-content-main fade-in">
            <FinanceAdmin />
          </div>
        )}

        {activeTab === 'Instructors' && (
          <div className="admin-content-main">
            <section className="management-card-full">
              <div className="management-header">
                <h3>Instructors Management</h3>
                <button className="add-btn" onClick={() => setShowAddModal(true)}><LuUserPlus /> Add Instructor</button>
              </div>
              <table className="management-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Expertise</th><th>Phone</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {instructors.length > 0 ? instructors.map(inst => (
                    <tr key={inst._id}>
                      <td>{inst.fullName || inst.name}</td>
                      <td>{inst.email}</td>
                      <td>{inst.danceStyle || inst.expertise}</td>
                      <td>{inst.phone || 'N/A'}</td>
                      <td>
                        <div className="table-actions-group">
                          <button className="table-action-btn edit-btn" title="Edit" onClick={() => handleEditClick(inst)} aria-label="Edit instructor">
                            <LuPencil size={15} />
                          </button>
                          <button className="table-action-btn delete-btn" title="Delete" onClick={() => handleDeleteInstructor(inst._id)} aria-label="Delete instructor">
                            <LuTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="5" style={{textAlign:'center'}}>No instructors found</td></tr>}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {activeTab === 'Students' && (
          <div className="admin-content-main">
            <section className="management-card-full">
              <div className="management-header"><h3>Registered Students</h3></div>
              <table className="management-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Dance Style</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {students.length > 0 ? students.map((s) => (
                    <tr key={s._id}>
                      <td>{s.fullName || s.name}</td>
                      <td>{s.email}</td>
                      <td>{s.danceStyle || 'N/A'}</td>
                      <td><span className="status-badge-active">Active</span></td>
                      <td>
                        <button className="table-action-btn delete-btn" title="Delete" onClick={() => handleDeleteStudent(s._id)} aria-label="Delete student">
                          <LuTrash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="5" style={{textAlign:'center'}}>No students found</td></tr>}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {activeTab === 'Dance Styles' && (
          <div className="admin-content-main">
            <section className="management-card-full">
              <div className="section-header-flex" style={{ padding: '20px 25px' }}>
                <h3>Dance Styles Management</h3>
                <button className="add-btn" onClick={() => handleOpenStyleModal(null)}><LuPlus /> Add Style</button>
              </div>
              <table className="management-table">
                <thead>
                  <tr><th>Style Name</th><th>Description Snippet</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {styles.length > 0 ? styles.map(s => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 'bold' }}>{s.name}</td>
                      <td style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.description}</td>
                      <td>
                        <div className="table-actions-group">
                          <button className="table-action-btn edit-btn" title="Edit" onClick={() => handleOpenStyleModal(s)} aria-label="Edit style">
                            <LuPencil size={15} />
                          </button>
                          <button className="table-action-btn delete-btn" title="Delete" onClick={() => handleDeleteStyle(s._id)} aria-label="Delete style">
                            <LuTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="3" style={{textAlign:'center'}}>No dance styles found</td></tr>}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {activeTab === 'Gurus' && (
          <div className="admin-content-main">
            <section className="management-card-premium" style={{ marginBottom: '24px' }}>
              <form onSubmit={handleSaveGurusHeader} style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px', color: 'var(--typo-body-muted, #ccc)' }}>Section Title</label>
                  <input
                    className="modal-form-input"
                    required
                    value={masterPageState.gurusTitle || ''}
                    onChange={(e) => setMasterPageState({ ...masterPageState, gurusTitle: e.target.value })}
                    style={{ marginBottom: 0 }}
                  />
                </div>
                <div style={{ flex: 2, minWidth: '260px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px', color: 'var(--typo-body-muted, #ccc)' }}>Section Subtitle</label>
                  <input
                    className="modal-form-input"
                    required
                    value={masterPageState.gurusSubtitle || ''}
                    onChange={(e) => setMasterPageState({ ...masterPageState, gurusSubtitle: e.target.value })}
                    style={{ marginBottom: 0 }}
                  />
                </div>
                <button type="submit" className="save-btn-premium" style={{ width: 'auto', padding: '11px 22px' }} disabled={isSavingGurusHeader}>
                  <LuSave size={14} style={{ marginRight: '6px' }} />
                  {isSavingGurusHeader ? 'Saving...' : 'Save Title'}
                </button>
              </form>
            </section>
            <section className="management-card-full">
              <div className="section-header-flex" style={{ padding: '20px 25px' }}>
                <h3>Gurus Management</h3>
                <button className="add-btn" onClick={() => handleOpenGuruModal(null)}><LuPlus /> Add Guru</button>
              </div>
              <table className="management-table">
                <thead>
                  <tr><th>Name</th><th>Style</th><th>Description Snippet</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {gurus.length > 0 ? gurus.map(g => (
                    <tr key={g._id}>
                      <td style={{ fontWeight: 'bold' }}>{g.name}</td>
                      <td>{g.style}</td>
                      <td style={{ maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.description}</td>
                      <td>
                        <div className="table-actions-group">
                          <button className="table-action-btn edit-btn" title="Edit" onClick={() => handleOpenGuruModal(g)} aria-label="Edit guru">
                            <LuPencil size={15} />
                          </button>
                          <button className="table-action-btn delete-btn" title="Delete" onClick={() => handleDeleteGuru(g._id)} aria-label="Delete guru">
                            <LuTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : <tr><td colSpan="4" style={{textAlign:'center'}}>No Gurus found</td></tr>}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {activeTab === 'Productions' && (
          <div className="fade-in" style={{ padding: '10px 0' }}>
            <header style={{ textAlign: 'center', marginBottom: '30px', position: 'relative' }}>
              <h2 className="dashboard-section-title">{productionsPageState.pageTitle}</h2>
              <p className="dashboard-section-subtitle">{productionsPageState.pageSubtitle}</p>
              <button className="add-btn add-btn-right-desktop" onClick={() => setShowAddProdModal(true)}>
                <LuPlus /> Add Production
              </button>
            </header>

            <section className="management-card-premium" style={{ maxWidth: '1100px', margin: '0 auto 30px' }}>
              <form onSubmit={handleSaveProductionsPageHeader} style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px', color: 'var(--typo-body-muted, #ccc)' }}>Page Title</label>
                  <input
                    className="modal-form-input"
                    required
                    value={productionsPageState.pageTitle}
                    onChange={(e) => setProductionsPageState({ ...productionsPageState, pageTitle: e.target.value })}
                    style={{ marginBottom: 0 }}
                  />
                </div>
                <div style={{ flex: 2, minWidth: '260px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '5px', color: 'var(--typo-body-muted, #ccc)' }}>Page Subtitle</label>
                  <input
                    className="modal-form-input"
                    required
                    value={productionsPageState.pageSubtitle}
                    onChange={(e) => setProductionsPageState({ ...productionsPageState, pageSubtitle: e.target.value })}
                    style={{ marginBottom: 0 }}
                  />
                </div>
                <button type="submit" className="save-btn-premium" style={{ width: 'auto', padding: '11px 22px' }} disabled={isSavingProdPage}>
                  <LuSave size={14} style={{ marginRight: '6px' }} />
                  {isSavingProdPage ? 'Saving...' : 'Save Header'}
                </button>
              </form>
            </section>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '40px',
              maxWidth: '1100px',
              margin: 'auto'
            }}>
              {productions.length > 0 ? productions.map((prod) => (
                <div key={prod._id} className="prod-card glass-hero-panel" style={{
                  borderRadius: '14px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
                  position: 'relative',
                  padding: 0,
                  overflow: 'hidden'
                }}>
                  <div style={{ overflow: 'hidden', borderRadius: '14px 14px 0 0', position: 'relative' }}>
                    <img 
                      src={resolveMediaUrl(prod.image)}
                      alt={prod.title} 
                      style={{ width: '100%', height: '250px', objectFit: 'cover', display: 'block' }} 
                    />
                    <div style={{ position: 'absolute', top: '15px', right: '15px', display: 'flex', gap: '10px', zIndex: 2 }}>
                        <button 
                          className="pencil-edit-overlay" 
                          onClick={() => handleEditProdClick(prod)}
                          style={{
                            backgroundColor: 'var(--wine, #722F37)', color: 'white', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}
                        >
                          <LuPencil size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduction(prod._id)}
                          style={{
                            backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '50%', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
                          }}
                        >
                          <LuTrash2 size={18} />
                        </button>
                    </div>
                  </div>

                  <div style={{ padding: '20px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--typo-accent, var(--brand-pink))', fontWeight: 'bold' }}>{prod.year}</span>
                    <h3 style={{ margin: '5px 0', color: 'var(--typo-h3, var(--brand-pink))', fontSize: '1.4rem' }}>{prod.title}</h3>
                    <p style={{ fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--typo-body-muted, #d1d5db)' }}>{prod.subtitle}</p>
                    {prod.description && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--typo-body, #e5e7eb)', marginTop: '8px' }}>{prod.description}</p>
                    )}
                    {prod.videoUrl && (
                      <div style={{ marginTop: '10px' }}>
                        <video src={resolveMediaUrl(prod.videoUrl)} controls muted style={{ width: '100%', maxHeight: '150px', borderRadius: '8px', objectFit: 'cover' }} />
                      </div>
                    )}
                  </div>
                </div>
              )) : (
                <div style={{ textAlign: 'center', gridColumn: '1 / -1', padding: '40px' }}>
                  <p>No productions found in the database. Please check backend routes.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'Background Photos & Video' && (
          <div className="admin-content-main fade-in">
            <div className="media-settings-split-container">
              {/* Left Column: Background Video */}
              <section className="management-card-premium video-config-card">
                <div className="section-header-flex">
                  <h3>Home Page Background Video</h3>
                </div>
                <div className="card-body-content">
                  <form onSubmit={handleUpdateSettings}>
                    <div className="settings-group">
                      <p className="helper-text">
                        Choose to either upload a video file or provide a direct video URL (MP4).
                      </p>
                      <div className="input-stack">
                        <label>Direct Video URL (MP4 Only)</label>
                        <input 
                          type="text" 
                          className="modal-form-input" 
                          placeholder="https://example.com/video.mp4"
                          value={videoUrlInput}
                          onChange={(e) => {
                            setVideoUrlInput(e.target.value);
                            setNewVideoFile(null);
                          }}
                        />
                        <small style={{color: '#E491C9', fontSize: '10px', marginTop: '4px', display: 'block'}}>
                          ⚠️ NOTE: YouTube/Vimeo links do NOT work here. Use direct .mp4 links.
                        </small>
                      </div>
                      <div className="divider-or">
                        <span className="line"></span>
                        <span className="text">OR</span>
                        <span className="line"></span>
                      </div>
                      <div className="file-drop-area">
                        <label className="file-label">Upload Video File</label>
                        <input 
                          type="file" 
                          accept="video/*" 
                          onChange={(e) => {
                            setNewVideoFile(e.target.files[0]);
                            setVideoUrlInput('');
                          }} 
                        />
                      </div>
                    </div>

                    {settings.homeVideoUrl && (
                      <div className="preview-video-container">
                        <label className="preview-label">Current Video Preview</label>
                        <video 
                          src={resolveMediaUrl(settings.homeVideoUrl)} 
                          controls 
                          muted 
                        />
                      </div>
                    )}
                    <button type="submit" className="save-btn-premium" disabled={isUpdatingSettings}>
                      {isUpdatingSettings
                        ? (videoUploadProgress > 0 && videoUploadProgress < 100
                            ? `Uploading... ${videoUploadProgress}%`
                            : 'Processing & Saving...')
                        : 'Save Background Video'}
                    </button>
                  </form>
                </div>
              </section>

              {/* Right Column: Signature Gallery */}
              <section className="management-card-premium gallery-config-card">
                <div className="section-header-flex">
                  <div className="title-stack">
                    <h3>Signature Performances Gallery</h3>
                    <span className="subtitle">Interactive 3D Carousel</span>
                  </div>
                  <button className="add-btn-circle" onClick={() => handleOpenSignatureModal()}>
                    <LuPlus size={20} />
                  </button>
                </div>
                <div className="data-table-wrapper-glass">
                  <table className="modern-table-compact">
                    <thead>
                      <tr>
                        <th>Preview</th>
                        <th>Title</th>
                        <th>Content Status</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {signatures.map((sig) => (
                        <tr key={sig._id}>
                          <td>
                            <div className="table-img-wrapper" style={{ position: 'relative' }}>
                              {sig.image ? (
                                <img 
                                  src={resolveMediaUrl(sig.image)} 
                                  alt=""
                                />
                              ) : (
                                <div style={{ width: '50px', height: '50px', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}>
                                   <LuPlus style={{ color: '#666' }} />
                                </div>
                              )}
                              {sig.videoUrl && (
                                <div style={{ position: 'absolute', bottom: '2px', right: '2px', background: 'rgba(114, 47, 55, 0.9)', borderRadius: '50%', padding: '3px', display: 'flex' }}>
                                  <LuPlay size={10} style={{ color: 'white' }} />
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="font-medium text-white-80">{sig.title}</td>
                          <td>
                            <span style={{ fontSize: '10px', color: '#aaa' }}>
                              {sig.image ? '📸 Photo ' : ''}
                              {sig.videoUrl ? '🎬 Video' : ''}
                            </span>
                          </td>
                          <td className="text-right">
                            <div className="table-actions-group text-right">
                              <button className="table-action-btn edit-btn" title="Edit" onClick={() => handleOpenSignatureModal(sig)} aria-label="Edit performance"><LuPencil size={15} /></button>
                              <button className="table-action-btn delete-btn" title="Delete" onClick={() => handleDeleteSignature(sig._id)} aria-label="Delete performance"><LuTrash2 size={15} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'Theme' && (
          <div className="admin-content-main fade-in">
            {/* Theme Settings Customizer */}
            <section className="management-card-premium theme-config-card" style={{ width: '100%' }}>
              <div className="section-header-flex">
                <div className="title-stack">
                  <h3>Live Color Palette & Theme Management</h3>
                  <span className="subtitle" style={{ color: 'var(--brand-pink)' }}>
                    Re-theme the entire website and dashboards in real-time. Save custom themes, switch palettes, and restore previous themes safely.
                  </span>
                </div>
              </div>

              <div className="card-body-content" style={{ marginTop: '20px' }}>
                
                {/* 1. Restore Previous Theme Banner */}
                <div className="theme-restore-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(228, 145, 201, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand-pink)' }}>
                      <LuRotateCcw size={20} />
                    </div>
                    <div>
                      <h5 style={{ margin: 0, color: 'white', fontSize: '0.95rem', fontWeight: 600 }}>
                        {previousTheme ? `Previous Theme: ${previousTheme.name || 'Available'}` : 'Restore Previous Theme'}
                      </h5>
                      <p style={{ margin: '3px 0 0', color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.8rem' }}>
                        {previousTheme 
                          ? 'Quickly switch back to the theme that was active before your latest change.'
                          : 'Whenever you apply a new theme or preset, your previous theme is saved here so you can revert anytime.'}
                      </p>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    {previousTheme && (
                      <div className="theme-palette-dots" title="Previous theme colors">
                        {['wine', 'brandPink', 'brandPurple', 'darkNavy', 'deepPurple', 'lightPurple', 'lightGray'].map((key) => {
                          const c = (previousTheme.colors || previousTheme)[key];
                          return c ? <span key={key} className="theme-dot" style={{ backgroundColor: c }} title={`${key}: ${c}`} /> : null;
                        })}
                      </div>
                    )}
                    <button 
                      type="button" 
                      className="btn-theme-action btn-theme-restore"
                      onClick={handleRestorePreviousTheme}
                      disabled={!previousTheme}
                    >
                      <LuRotateCcw size={16} /> Restore Previous Theme
                    </button>
                  </div>
                </div>

                {/* 2. Save Theme: Save Current Palette */}
                <section className="theme-section-card">
                  <div className="theme-card-title">
                    <LuBookmark style={{ color: 'var(--brand-pink)' }} />
                    <span>Save Theme: Save Current Palette</span>
                  </div>
                  <div className="theme-card-subtitle">
                    Save your current customized colors into your personal Saved Themes list before switching or testing new themes.
                  </div>
                  <form onSubmit={handleSaveCurrentTheme} className="theme-save-form">
                    <input 
                      type="text" 
                      className="theme-name-input"
                      placeholder="Enter theme name (e.g., Royal Maroon Velvet, Deep Sunset, Neon Dusk)..."
                      value={newThemeName}
                      onChange={(e) => setNewThemeName(e.target.value)}
                    />
                    <button 
                      type="submit" 
                      className="btn-theme-action btn-theme-save"
                      disabled={isSavingCustomTheme}
                    >
                      <LuSave size={16} /> {isSavingCustomTheme ? 'Saving Theme...' : 'Save Theme'}
                    </button>
                  </form>
                </section>

                {/* 3. Saved Themes: List previously saved themes with Apply & Delete */}
                <section className="theme-section-card">
                  <div className="theme-card-title">
                    <LuPalette style={{ color: 'var(--brand-pink)' }} />
                    <span>Saved Themes ({savedThemes.length})</span>
                  </div>
                  <div className="theme-card-subtitle">
                    Display of previously saved themes. Click "Apply Theme" to switch palettes, or "Delete Theme" to remove ones you no longer need.
                  </div>

                  {savedThemes.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '30px 20px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '12px', border: '1px dashed rgba(255, 255, 255, 0.1)' }}>
                      <LuSparkles size={28} style={{ color: 'var(--brand-pink)', marginBottom: '8px' }} />
                      <p style={{ color: 'white', margin: '0 0 5px', fontWeight: 600 }}>No custom saved themes yet</p>
                      <p style={{ color: 'rgba(255, 255, 255, 0.5)', margin: 0, fontSize: '0.85rem' }}>
                        Pick your colors below and click <strong>"Save Theme"</strong> to save your favorite palettes here!
                      </p>
                    </div>
                  ) : (
                    <div className="saved-themes-grid">
                      {savedThemes.map((saved) => {
                        const active = isThemeActive(saved.colors || saved);
                        return (
                          <div key={saved.id || saved.name} className={`saved-theme-card ${active ? 'active-card' : ''}`}>
                            <div className="theme-card-head">
                              <div>
                                <h6 className="theme-card-name">{saved.name}</h6>
                                <div className="theme-card-date">
                                  {saved.createdAt ? new Date(saved.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Saved Palette'}
                                </div>
                              </div>
                              {active && (
                                <span className="theme-active-tag">
                                  <LuCheck size={12} /> Active
                                </span>
                              )}
                            </div>

                            <div className="theme-palette-dots" title="Color palette preview">
                              {['wine', 'brandPink', 'brandPurple', 'darkNavy', 'deepPurple', 'lightPurple', 'lightGray'].map((key) => {
                                const colorVal = (saved.colors || saved)[key];
                                return colorVal ? (
                                  <span key={key} className="theme-dot" style={{ backgroundColor: colorVal }} title={`${key}: ${colorVal}`} />
                                ) : null;
                              })}
                            </div>

                            <div className="theme-card-actions">
                              <button 
                                type="button" 
                                className={`btn-card-apply ${active ? 'is-active' : ''}`}
                                onClick={() => handleApplyTheme(saved.colors || saved, saved.name)}
                              >
                                {active ? <><LuCheck size={14} /> Applied</> : <><LuSparkles size={14} /> Apply Theme</>}
                              </button>
                              <button 
                                type="button" 
                                className="btn-card-delete"
                                title="Delete this saved theme"
                                onClick={() => handleDeleteTheme(saved.id, saved.name)}
                              >
                                <LuTrash2 size={16} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 4. Curated Presets */}
                <div className="presets-container" style={{ marginBottom: '30px' }}>
                  <h5 style={{ color: 'white', fontSize: '1rem', marginBottom: '15px' }}>One-Click Curated Presets:</h5>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                    {THEME_PRESETS.map((preset) => {
                      const active = isThemeActive(preset.theme);
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          className="modern-btn"
                          style={{
                            padding: '8px 18px',
                            fontSize: '0.85rem',
                            background: active ? 'linear-gradient(135deg, var(--wine), var(--brand-purple))' : 'rgba(255, 255, 255, 0.05)',
                            border: active ? '1px solid var(--brand-pink)' : '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '20px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            color: 'white',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                          onClick={() => handleApplyTheme(preset.theme, preset.name)}
                        >
                          {active && <LuCheck size={14} />} {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Live Color Customizer */}
                <form onSubmit={handleSaveTheme}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                    <div className="settings-group" style={{ background: 'rgba(0,0,0,0.25)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(228,145,201,0.2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h6 style={{ color: 'var(--brand-pink)', margin: 0, fontWeight: 'bold', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <LuPalette size={16} /> Website Colors
                        </h6>
                        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.55)', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '10px' }}>Easy Mode</span>
                      </div>

                      {/* 1-Click Full-Site Color Generator */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', marginBottom: '16px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div>
                          <label style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 700, margin: 0, display: 'block' }}>Quick Full-Site Color:</label>
                          <span style={{ fontSize: '0.73rem', color: '#aaa' }}>Pick 1 color to auto-update background, cards &amp; buttons together</span>
                        </div>
                        <input
                          type="color"
                          value={themeState.brandPurple || '#982598'}
                          onChange={(e) => handleQuickFullTheme(e.target.value)}
                          title="Pick 1 color to change the entire website theme"
                          style={{ border: 'none', background: 'transparent', width: '48px', height: '36px', cursor: 'pointer' }}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {[
                          { key: 'darkNavy', label: 'Website Background', desc: 'Main page, header, footer & modal background' },
                          { key: 'deepPurple', label: 'Card & Box Background', desc: 'All cards, FAQ boxes, tables & panels' },
                          { key: 'wine', label: 'Button Color (Main)', desc: 'Primary buttons, active tabs & scrollbar' },
                          { key: 'brandPurple', label: 'Button & Glow Accent', desc: 'Button gradient & background glow' },
                          { key: 'brandPink', label: 'Highlight & Border Color', desc: 'Icons, active borders, badges & links' },
                        ].map((item) => (
                          <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                            <div>
                              <label style={{ fontSize: '0.85rem', color: '#ddd', fontWeight: 600, margin: 0 }}>{item.label}:</label>
                              <span style={{ display: 'block', fontSize: '0.72rem', color: '#888' }}>{item.desc}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <input
                                type="text"
                                value={themeState[item.key] || ''}
                                onChange={(e) => handleColorChange(item.key, e.target.value)}
                                placeholder="#000000"
                                maxLength={7}
                                style={{
                                  width: '78px',
                                  padding: '4px 7px',
                                  fontSize: '0.75rem',
                                  fontFamily: 'monospace',
                                  color: '#fff',
                                  background: 'rgba(255,255,255,0.07)',
                                  border: '1px solid rgba(255,255,255,0.16)',
                                  borderRadius: '6px'
                                }}
                              />
                              <input
                                type="color"
                                value={isValidHex(themeState[item.key]) ? themeState[item.key] : '#000000'}
                                onChange={(e) => handleColorChange(item.key, e.target.value)}
                                style={{ border: 'none', background: 'transparent', width: '42px', height: '32px', cursor: 'pointer', borderRadius: '6px' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Typography Colors */}
                    <div className="settings-group" style={{ background: 'rgba(0,0,0,0.25)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(228,145,201,0.2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h6 style={{ color: 'var(--brand-pink)', margin: 0, fontWeight: 'bold', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <LuPalette size={16} /> Typography Colors
                        </h6>
                        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '10px' }}>Hierarchy</span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {[
                          { key: 'colorH1', label: 'Heading 1 (Hero & Titles):', desc: 'Main hero & page title color', fallback: '#E491C9' },
                          { key: 'colorH2', label: 'Heading 2 (Section Titles):', desc: 'Page sections & major cards', fallback: '#E491C9' },
                          { key: 'colorH3', label: 'Subheadings (H3 / H4):', desc: 'Subsections, card headers, labels', fallback: '#D4A0E8' },
                          { key: 'colorBody', label: 'Paragraph & Body Text:', desc: 'Standard text, paragraphs, lists', fallback: '#E8E0F0' },
                          { key: 'colorBodyMuted', label: 'Muted Description Text:', desc: 'Subtitles, metadata, timestamps', fallback: '#B3A6C4' },
                          { key: 'colorAccent', label: 'Accent / Highlight Color:', desc: 'Badges, quotes, decorative markers', fallback: '#E491C9' },
                        ].map((item) => (
                          <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                            <div>
                              <label style={{ fontSize: '0.85rem', color: '#ddd', fontWeight: 600, margin: 0 }}>{item.label}</label>
                              <span style={{ display: 'block', fontSize: '0.72rem', color: '#888' }}>{item.desc}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <input
                                type="text"
                                value={typographyState[item.key] || ''}
                                onChange={(e) => handleTypographyChange(item.key, e.target.value)}
                                placeholder={item.fallback}
                                maxLength={7}
                                style={{
                                  width: '78px',
                                  padding: '4px 7px',
                                  fontSize: '0.75rem',
                                  fontFamily: 'monospace',
                                  color: '#fff',
                                  background: 'rgba(255,255,255,0.07)',
                                  border: '1px solid rgba(255,255,255,0.16)',
                                  borderRadius: '6px'
                                }}
                              />
                              <input
                                type="color"
                                value={isValidHex(typographyState[item.key]) ? typographyState[item.key] : item.fallback}
                                onChange={(e) => handleTypographyChange(item.key, e.target.value)}
                                style={{ border: 'none', background: 'transparent', width: '42px', height: '32px', cursor: 'pointer', borderRadius: '6px' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Typography Font Styles */}
                    <div className="settings-group" style={{ background: 'rgba(0,0,0,0.25)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(228,145,201,0.2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h6 style={{ color: 'var(--brand-pink)', margin: 0, fontWeight: 'bold', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <LuSparkles size={16} /> Font Styles & Families
                        </h6>
                        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '10px' }}>Pairings</span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.85rem', color: '#ddd', fontWeight: 600, marginBottom: '6px', display: 'block' }}>
                            Headings Font (H1 / H2 / Brand):
                          </label>
                          <select 
                            className="modern-form-input typo-select-box"
                            value={typographyState.fontDisplay}
                            onChange={(e) => handleTypographyChange('fontDisplay', e.target.value)}
                            style={{ width: '100%', padding: '10px 12px', background: 'color-mix(in srgb, var(--deep-purple) 35%, var(--dark-navy))', color: 'white', border: '1px solid rgba(228,145,201,0.3)', borderRadius: '8px', fontSize: '0.88rem' }}
                          >
                            {FONT_DISPLAY_OPTIONS.map((f) => (
                              <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.85rem', color: '#ddd', fontWeight: 600, marginBottom: '6px', display: 'block' }}>
                            Subheadings Font (H3 / H4 / Card Headers):
                          </label>
                          <select 
                            className="modern-form-input typo-select-box"
                            value={typographyState.fontSubheading}
                            onChange={(e) => handleTypographyChange('fontSubheading', e.target.value)}
                            style={{ width: '100%', padding: '10px 12px', background: 'color-mix(in srgb, var(--deep-purple) 35%, var(--dark-navy))', color: 'white', border: '1px solid rgba(228,145,201,0.3)', borderRadius: '8px', fontSize: '0.88rem' }}
                          >
                            {FONT_SUBHEADING_OPTIONS.map((f) => (
                              <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.85rem', color: '#ddd', fontWeight: 600, marginBottom: '6px', display: 'block' }}>
                            Paragraph & Body Font (All readable text):
                          </label>
                          <select 
                            className="modern-form-input typo-select-box"
                            value={typographyState.fontBody}
                            onChange={(e) => handleTypographyChange('fontBody', e.target.value)}
                            style={{ width: '100%', padding: '10px 12px', background: 'color-mix(in srgb, var(--deep-purple) 35%, var(--dark-navy))', color: 'white', border: '1px solid rgba(228,145,201,0.3)', borderRadius: '8px', fontSize: '0.88rem' }}
                          >
                            {FONT_BODY_OPTIONS.map((f) => (
                              <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.85rem', color: '#ddd', fontWeight: 600, marginBottom: '6px', display: 'block' }}>
                            Heading Style / Accent:
                          </label>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            {['normal', 'italic'].map((styleOpt) => (
                              <button
                                key={styleOpt}
                                type="button"
                                style={{
                                  flex: 1,
                                  padding: '8px',
                                  fontSize: '0.82rem',
                                  background: typographyState.headingStyle === styleOpt ? 'linear-gradient(135deg, var(--wine), var(--brand-purple))' : 'rgba(255,255,255,0.06)',
                                  border: typographyState.headingStyle === styleOpt ? '1px solid var(--brand-pink)' : '1px solid rgba(255,255,255,0.1)',
                                  borderRadius: '8px',
                                  color: 'white',
                                  fontStyle: styleOpt,
                                  cursor: 'pointer',
                                  textTransform: 'capitalize',
                                  transition: 'all 0.2s ease'
                                }}
                                onClick={() => handleTypographyChange('headingStyle', styleOpt)}
                              >
                                {styleOpt === 'italic' ? 'Italic Accent' : 'Standard'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Curated Typography Pairings */}
                        <div style={{ marginTop: '8px' }}>
                          <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: '8px' }}>
                            ⚡ One-Click Curated Font Pairings:
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {TYPOGRAPHY_PRESETS.map((p) => (
                              <button
                                key={p.name}
                                type="button"
                                style={{
                                  padding: '5px 10px',
                                  fontSize: '0.74rem',
                                  background: 'rgba(228,145,201,0.08)',
                                  border: '1px solid rgba(228,145,201,0.25)',
                                  borderRadius: '12px',
                                  color: 'var(--brand-pink)',
                                  cursor: 'pointer'
                                }}
                                onClick={() => handleApplyTypographyPreset(p.typography)}
                              >
                                {p.name.split(' (')[0]}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Live Typography Preview Card */}
                    <div className="settings-group" style={{ background: 'rgba(15, 12, 30, 0.6)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(228,145,201,0.25)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                          <h6 style={{ color: 'var(--brand-pink)', margin: 0, fontWeight: 'bold', fontSize: '0.95rem' }}>
                            👁️ Live Typography Hierarchy
                          </h6>
                          <span style={{ fontSize: '0.7rem', color: '#2ecc71', background: 'rgba(46, 204, 113, 0.1)', padding: '2px 8px', borderRadius: '10px' }}>Real-time</span>
                        </div>

                        <div style={{ padding: '16px', background: 'rgba(0,0,0,0.3)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <div style={{ marginBottom: '8px' }}>
                            <span style={{ 
                              display: 'inline-block',
                              fontSize: '0.65rem',
                              letterSpacing: '2px',
                              textTransform: 'uppercase',
                              color: typographyState.colorAccent || 'var(--brand-pink)',
                              background: 'rgba(228,145,201,0.1)',
                              border: '1px solid rgba(228,145,201,0.3)',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              marginBottom: '6px'
                            }}>
                              ✦ Classical & Contemporary
                            </span>
                            <h3 style={{ 
                              fontFamily: typographyState.fontDisplay,
                              fontStyle: typographyState.headingStyle || 'normal',
                              color: typographyState.colorH1 || 'var(--brand-pink)',
                              margin: '0 0 6px 0',
                              fontSize: '1.4rem',
                              lineHeight: 1.2
                            }}>
                              The Language of the Soul
                            </h3>
                            <h5 style={{ 
                              fontFamily: typographyState.fontSubheading || typographyState.fontDisplay,
                              color: typographyState.colorH3 || '#D4A0E8',
                              margin: '0 0 10px 0',
                              fontSize: '0.95rem',
                              fontWeight: 500
                            }}>
                              Masterclasses, Productions & DMT
                            </h5>
                          </div>

                          <p style={{ 
                            fontFamily: typographyState.fontBody,
                            color: typographyState.colorBody || '#E8E0F0',
                            fontSize: '0.85rem',
                            lineHeight: 1.6,
                            margin: '0 0 10px 0'
                          }}>
                            Bridging technical dance excellence with emotional healing. We cultivate a sanctuary where artistry meets modern expression.
                          </p>

                          <p style={{ 
                            fontFamily: typographyState.fontBody,
                            color: typographyState.colorBodyMuted || '#B3A6C4',
                            fontSize: '0.75rem',
                            margin: 0
                          }}>
                            Enrolling 200+ dancers across Kathak, Contemporary & Ballet.
                          </p>
                        </div>
                      </div>

                      <div style={{ marginTop: '14px', fontSize: '0.78rem', color: '#888', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>💡 Click <strong>Save Website Theme</strong> below to permanently apply these fonts & colors across your live site!</span>
                      </div>
                    </div>
                  </div>

                  {/* Live Website Demo View Window */}
                  <div
                    className="settings-group"
                    style={{
                      background: 'rgba(15, 12, 30, 0.6)',
                      padding: '20px',
                      borderRadius: '14px',
                      border: '1px solid rgba(228,145,201,0.25)',
                      marginBottom: '26px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h6 style={{ color: 'var(--brand-pink)', margin: 0, fontWeight: 'bold', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          👁️ Live Website Demo View (Click Any Element to Change Color)
                        </h6>
                        <span style={{ fontSize: '0.7rem', color: '#2ecc71', background: 'rgba(46, 204, 113, 0.1)', padding: '2px 8px', borderRadius: '10px' }}>
                          Interactive Live Demo
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={handleUndoThemeEdit}
                          disabled={themeUndoStack.length === 0}
                          style={{
                            padding: '5px 11px',
                            fontSize: '0.75rem',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.16)',
                            background: 'rgba(255,255,255,0.06)',
                            color: '#fff',
                            cursor: themeUndoStack.length === 0 ? 'not-allowed' : 'pointer',
                            opacity: themeUndoStack.length === 0 ? 0.45 : 1,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontWeight: 600
                          }}
                        >
                          <LuRotateCcw size={13} /> Undo {themeUndoStack.length > 0 ? `(${themeUndoStack.length})` : ''}
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                          {['desktop', 'mobile'].map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setDemoViewport(mode)}
                              style={{
                                padding: '4px 12px',
                                fontSize: '0.74rem',
                                borderRadius: '7px',
                                border: 'none',
                                cursor: 'pointer',
                                textTransform: 'capitalize',
                                fontWeight: 600,
                                background: demoViewport === mode ? 'linear-gradient(135deg, var(--wine), var(--brand-purple))' : 'transparent',
                                color: demoViewport === mode ? '#fff' : 'rgba(255,255,255,0.6)',
                                transition: 'all 0.2s ease'
                              }}
                            >
                              {mode === 'desktop' ? '🖥️ Desktop' : '📱 Mobile'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Interactive Click-to-Color Active Target Bar */}
                    {(() => {
                      const activeVal = selectedColorTarget.group === 'theme'
                        ? (themeState[selectedColorTarget.key] || '#15173D')
                        : (typographyState[selectedColorTarget.key] || '#E491C9');
                      const updateActiveColor = (nextVal) => {
                        if (selectedColorTarget.group === 'theme') {
                          handleColorChange(selectedColorTarget.key, nextVal);
                        } else {
                          handleTypographyChange(selectedColorTarget.key, nextVal);
                        }
                      };
                      return (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '12px',
                            padding: '10px 14px',
                            marginBottom: '14px',
                            borderRadius: '10px',
                            background: 'rgba(228, 145, 201, 0.08)',
                            border: '1px solid rgba(228, 145, 201, 0.35)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--brand-pink)', textTransform: 'uppercase' }}>
                              Selected Element:
                            </span>
                            <strong style={{ color: '#fff', fontSize: '0.88rem' }}>{selectedColorTarget.label}</strong>
                            <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.6)' }}>({selectedColorTarget.desc})</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input
                              type="text"
                              value={activeVal}
                              onChange={(e) => updateActiveColor(e.target.value)}
                              maxLength={7}
                              placeholder="#000000"
                              style={{
                                width: '84px',
                                padding: '5px 8px',
                                fontSize: '0.8rem',
                                fontFamily: 'monospace',
                                color: '#fff',
                                background: 'rgba(0,0,0,0.45)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: '7px'
                              }}
                            />
                            <input
                              type="color"
                              value={isValidHex(activeVal) ? activeVal : '#000000'}
                              onChange={(e) => updateActiveColor(e.target.value)}
                              style={{ border: 'none', background: 'transparent', width: '40px', height: '32px', cursor: 'pointer' }}
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {/* Browser Frame */}
                    <div
                      style={{
                        maxWidth: demoViewport === 'mobile' ? '375px' : '100%',
                        margin: '0 auto',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        border: `1px solid ${themeState.brandPink || '#E491C9'}44`,
                        background: themeState.darkNavy || '#15173D',
                        boxShadow: `0 14px 36px rgba(0, 0, 0, 0.45), 0 0 24px ${themeState.brandPurple || '#982598'}22`,
                        transition: 'max-width 0.3s ease'
                      }}
                    >
                      {/* Browser Chrome Bar */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '9px 14px',
                          background: 'rgba(0, 0, 0, 0.45)',
                          borderBottom: '1px solid rgba(255,255,255,0.08)'
                        }}
                      >
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#ff5f56', display: 'inline-block' }} />
                          <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#ffbd2e', display: 'inline-block' }} />
                          <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#27c93f', display: 'inline-block' }} />
                        </div>
                        <div
                          style={{
                            flex: 1,
                            maxWidth: '320px',
                            margin: '0 12px',
                            padding: '3px 10px',
                            borderRadius: '6px',
                            background: 'rgba(255,255,255,0.06)',
                            color: 'rgba(255,255,255,0.65)',
                            fontSize: '0.7rem',
                            textAlign: 'center',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          https://ruhdanceproduction.com
                        </div>
                        <span style={{ fontSize: '0.68rem', color: themeState.brandPink || '#E491C9', fontWeight: 600 }}>
                          Live Sync
                        </span>
                      </div>

                      {/* Mini Website Content */}
                      <div
                        style={{
                          background: `radial-gradient(circle at 80% 10%, ${themeState.brandPurple || '#982598'}33, transparent 55%), radial-gradient(circle at 15% 85%, ${themeState.deepPurple || '#4B0082'}55, transparent 55%), ${themeState.darkNavy || '#15173D'}`,
                          color: typographyState.colorBody || themeState.lightGray || '#F1E9E9',
                          fontFamily: typographyState.fontBody
                        }}
                      >
                        {/* Mini Navbar */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 18px',
                            background: 'rgba(0, 0, 0, 0.25)',
                            borderBottom: `1px solid ${themeState.lightPurple || '#D8BFD8'}22`
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span
                              style={{
                                fontFamily: typographyState.fontDisplay,
                                fontStyle: typographyState.headingStyle || 'normal',
                                color: typographyState.colorH1 || themeState.brandPink || '#E491C9',
                                fontWeight: 800,
                                fontSize: '1.05rem',
                                letterSpacing: '1.5px'
                              }}
                            >
                              RUH
                            </span>
                            {demoViewport === 'desktop' && (
                              <span
                                style={{
                                  fontFamily: typographyState.fontSubheading || typographyState.fontDisplay,
                                  color: typographyState.colorBodyMuted || '#B3A6C4',
                                  fontSize: '0.62rem',
                                  letterSpacing: '2px'
                                }}
                              >
                                DANCE PRODUCTION
                              </span>
                            )}
                          </div>

                          {demoViewport === 'desktop' && (
                            <div style={{ display: 'flex', gap: '14px', fontSize: '0.72rem', color: typographyState.colorBody || '#E8E0F0' }}>
                              <span style={{ color: typographyState.colorAccent || themeState.brandPink || '#E491C9', fontWeight: 600 }}>Home</span>
                              <span>Styles</span>
                              <span>Productions</span>
                              <span>DMT</span>
                              <span>Contact</span>
                            </div>
                          )}

                          <span
                            style={{
                              padding: '4px 12px',
                              borderRadius: '20px',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#fff',
                              background: `linear-gradient(135deg, ${themeState.wine || '#8B1E3F'}, ${themeState.brandPurple || '#982598'})`,
                              border: `1px solid ${themeState.brandPink || '#E491C9'}66`
                            }}
                          >
                            Join Now
                          </span>
                        </div>

                        {/* Mini Hero Section (Click any element to select & change its color) */}
                        <div
                          onClick={() => setSelectedColorTarget({ group: 'theme', key: 'darkNavy', label: 'Website Background', desc: 'Main page, header & footer background' })}
                          title="Click to edit Website Background color"
                          style={{
                            padding: demoViewport === 'mobile' ? '26px 16px' : '32px 24px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            borderBottom: `1px solid ${themeState.lightPurple || '#D8BFD8'}18`
                          }}
                        >
                          <span
                            onClick={(e) => { e.stopPropagation(); setSelectedColorTarget({ group: 'typo', key: 'colorAccent', label: 'Accent / Highlight Color', desc: 'Badges, quotes & decorative markers' }); }}
                            title="Click to edit Accent Color"
                            style={{
                              display: 'inline-block',
                              fontSize: '0.62rem',
                              letterSpacing: '2px',
                              textTransform: 'uppercase',
                              color: typographyState.colorAccent || themeState.brandPink || '#E491C9',
                              background: `${themeState.brandPink || '#E491C9'}1A`,
                              border: `1px solid ${themeState.brandPink || '#E491C9'}4D`,
                              padding: '3px 10px',
                              borderRadius: '14px',
                              marginBottom: '10px',
                              cursor: 'pointer'
                            }}
                          >
                            ✦ Classical &amp; Contemporary
                          </span>

                          <h2
                            onClick={(e) => { e.stopPropagation(); setSelectedColorTarget({ group: 'typo', key: 'colorH1', label: 'Heading 1 (Hero & Titles)', desc: 'Main hero & page title color' }); }}
                            title="Click to edit Heading 1 color"
                            style={{
                              fontFamily: typographyState.fontDisplay,
                              fontStyle: typographyState.headingStyle || 'normal',
                              color: typographyState.colorH1 || themeState.brandPink || '#E491C9',
                              fontSize: demoViewport === 'mobile' ? '1.75rem' : '2.2rem',
                              fontWeight: 800,
                              letterSpacing: '3px',
                              margin: '0 0 4px 0',
                              lineHeight: 1.1,
                              cursor: 'pointer'
                            }}
                          >
                            RUH
                          </h2>

                          <h4
                            onClick={(e) => { e.stopPropagation(); setSelectedColorTarget({ group: 'typo', key: 'colorH3', label: 'Subheadings (H3 / H4)', desc: 'Subsections, card headers & labels' }); }}
                            title="Click to edit Subheading color"
                            style={{
                              fontFamily: typographyState.fontSubheading || typographyState.fontDisplay,
                              color: typographyState.colorH3 || '#D4A0E8',
                              fontSize: demoViewport === 'mobile' ? '0.82rem' : '0.95rem',
                              letterSpacing: '3px',
                              textTransform: 'uppercase',
                              margin: '0 0 10px 0',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            Dance Production
                          </h4>

                          <p
                            onClick={(e) => { e.stopPropagation(); setSelectedColorTarget({ group: 'typo', key: 'colorBody', label: 'Paragraph & Body Text', desc: 'Standard text, paragraphs & lists' }); }}
                            title="Click to edit Paragraph & Body Text color"
                            style={{
                              fontFamily: typographyState.fontBody,
                              color: typographyState.colorBody || themeState.lightGray || '#E8E0F0',
                              fontSize: '0.8rem',
                              maxWidth: '500px',
                              margin: '0 auto 16px',
                              lineHeight: 1.55,
                              cursor: 'pointer'
                            }}
                          >
                            Bridging technical dance excellence with emotional healing. Experience Kathak, Contemporary, Ballet &amp; Dance Movement Therapy.
                          </p>

                          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span
                              onClick={(e) => { e.stopPropagation(); setSelectedColorTarget({ group: 'theme', key: 'wine', label: 'Button Color (Main)', desc: 'Primary buttons & active tabs' }); }}
                              title="Click to edit Primary Button color"
                              style={{
                                padding: '7px 18px',
                                borderRadius: '24px',
                                fontSize: '0.76rem',
                                fontWeight: 600,
                                color: '#fff',
                                cursor: 'pointer',
                                background: `linear-gradient(135deg, ${themeState.wine || '#8B1E3F'}, ${themeState.brandPink || '#E491C9'})`,
                                boxShadow: `0 4px 14px ${themeState.brandPink || '#E491C9'}44`
                              }}
                            >
                              Join Now
                            </span>
                            <span
                              style={{
                                padding: '7px 18px',
                                borderRadius: '24px',
                                fontSize: '0.76rem',
                                fontWeight: 600,
                                color: typographyState.colorAccent || themeState.brandPink || '#E491C9',
                                background: 'rgba(255,255,255,0.04)',
                                border: `1px solid ${themeState.lightPurple || '#D8BFD8'}55`
                              }}
                            >
                              Explore Styles
                            </span>
                          </div>
                        </div>

                        {/* Mini Content Cards Section */}
                        <div style={{ padding: demoViewport === 'mobile' ? '18px 14px' : '22px 24px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
                            <h5
                              style={{
                                fontFamily: typographyState.fontDisplay,
                                fontStyle: typographyState.headingStyle || 'normal',
                                color: typographyState.colorH2 || themeState.brandPink || '#E491C9',
                                fontSize: '1.05rem',
                                margin: 0,
                                fontWeight: 700
                              }}
                            >
                              Masterclasses & Productions
                            </h5>
                            <span
                              style={{
                                fontSize: '0.7rem',
                                color: typographyState.colorAccent || themeState.brandPink || '#E491C9',
                                fontWeight: 600
                              }}
                            >
                              View All →
                            </span>
                          </div>

                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: demoViewport === 'mobile' ? '1fr' : 'repeat(3, 1fr)',
                              gap: '12px'
                            }}
                          >
                            {[
                              { tag: 'CLASSICAL', title: 'Kathak Mastery', desc: 'Graceful storytelling, rhythm & traditional footwork.', meta: 'Mon & Wed • 6:00 PM' },
                              { tag: 'MODERN', title: 'Contemporary Flow', desc: 'Fluid movement, floorwork & expressive choreography.', meta: 'Tue & Thu • 7:30 PM' },
                              { tag: 'WELLNESS', title: 'DMT Healing', desc: 'Dance Movement Therapy for mind-body harmony.', meta: 'Weekends • 10:00 AM' }
                            ].map((card) => (
                              <div
                                key={card.title}
                                style={{
                                  background: `linear-gradient(160deg, ${themeState.deepPurple || '#4B0082'}33, rgba(0, 0, 0, 0.35))`,
                                  border: `1px solid ${themeState.lightPurple || '#D8BFD8'}2A`,
                                  borderRadius: '10px',
                                  padding: '12px'
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-block',
                                    fontSize: '0.58rem',
                                    letterSpacing: '1.5px',
                                    color: typographyState.colorAccent || themeState.brandPink || '#E491C9',
                                    fontWeight: 700,
                                    marginBottom: '4px'
                                  }}
                                >
                                  {card.tag}
                                </span>
                                <h6
                                  style={{
                                    fontFamily: typographyState.fontSubheading || typographyState.fontDisplay,
                                    color: typographyState.colorH3 || '#D4A0E8',
                                    fontSize: '0.86rem',
                                    margin: '0 0 4px 0',
                                    fontWeight: 600
                                  }}
                                >
                                  {card.title}
                                </h6>
                                <p
                                  style={{
                                    fontFamily: typographyState.fontBody,
                                    color: typographyState.colorBody || themeState.lightGray || '#E8E0F0',
                                    fontSize: '0.73rem',
                                    margin: '0 0 8px 0',
                                    lineHeight: 1.45
                                  }}
                                >
                                  {card.desc}
                                </p>
                                <span
                                  style={{
                                    fontFamily: typographyState.fontBody,
                                    color: typographyState.colorBodyMuted || '#B3A6C4',
                                    fontSize: '0.67rem'
                                  }}
                                >
                                  {card.meta}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Mini Footer */}
                        <div
                          style={{
                            padding: '10px 18px',
                            background: 'rgba(0, 0, 0, 0.35)',
                            borderTop: `1px solid ${themeState.lightPurple || '#D8BFD8'}18`,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.68rem',
                            color: typographyState.colorBodyMuted || '#B3A6C4'
                          }}
                        >
                          <span>© Ruh Dance Production</span>
                          <span style={{ color: typographyState.colorAccent || themeState.brandPink || '#E491C9' }}>
                            The Language of the Soul
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                    <button type="submit" className="save-btn-premium" style={{ flex: 2, minWidth: '220px' }} disabled={isUpdatingSettings}>
                      {isUpdatingSettings ? 'Saving Theme...' : 'Save Website Theme'}
                    </button>
                    <button 
                      type="button" 
                      className="save-btn-premium" 
                      style={{ flex: 1, minWidth: '180px', background: 'rgba(228, 145, 201, 0.15)', border: '1px solid rgba(228, 145, 201, 0.3)', color: 'var(--brand-pink)' }} 
                      onClick={handleRestorePreviousTheme}
                      disabled={!previousTheme}
                    >
                      <LuRotateCcw size={15} style={{ marginRight: '6px' }} /> Restore Previous Theme
                    </button>
                    <button 
                      type="button" 
                      className="save-btn-premium" 
                      style={{ flex: 1, minWidth: '150px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white' }} 
                      onClick={handleRevertTheme}
                    >
                      Reset to Default
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'Logo' && (
          <div className="admin-content-main fade-in">
            <form onSubmit={handleSaveLogo}>
              <div className="media-settings-split-container">
                {/* Left Column: Upload / Change Logo & Live Previews */}
                <section className="management-card-premium video-config-card">
                  <div className="section-header-flex">
                    <div className="title-stack">
                      <h3>Logo & Favicon Upload</h3>
                      <span className="subtitle">Change your brand logo & browser tab icon</span>
                    </div>
                  </div>
                  <div className="card-body-content">
                    <div className="settings-group">
                      <div className="file-drop-area" style={{ marginBottom: '12px' }}>
                        <label className="file-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <LuUpload size={16} /> Upload New Logo (PNG, JPG, WEBP, SVG)
                        </label>
                        <input
                          type="file"
                          accept="image/*,.svg"
                          onChange={(e) => handleLogoFileSelect(e.target.files?.[0])}
                        />
                        {logoFile && (
                          <small style={{ color: '#E491C9', display: 'block', marginTop: '6px' }}>
                            Selected: {logoFile.name}
                          </small>
                        )}
                      </div>

                      <div className="divider-or">
                        <span className="line"></span>
                        <span className="text">OR</span>
                        <span className="line"></span>
                      </div>

                      <div className="input-stack">
                        <label>Direct Logo Image URL</label>
                        <input
                          type="text"
                          className="modal-form-input"
                          placeholder="https://example.com/logo.png"
                          value={logoState.url || ''}
                          onChange={(e) => {
                            setLogoState({ ...logoState, url: e.target.value });
                            setLogoFile(null);
                            setLogoPreviewUrl('');
                          }}
                        />
                      </div>

                      <div className="input-stack" style={{ marginTop: '14px' }}>
                        <label>Browser Tab Favicon (Optional)</label>
                        <input
                          type="text"
                          className="modal-form-input"
                          placeholder="Leave blank to use main logo as favicon"
                          value={logoState.faviconUrl || ''}
                          onChange={(e) => {
                            setLogoState({ ...logoState, faviconUrl: e.target.value });
                            setFaviconFile(null);
                            setFaviconPreviewUrl('');
                          }}
                        />
                        <input
                          type="file"
                          accept="image/*,.ico,.svg"
                          style={{ marginTop: '8px', fontSize: '0.85rem', color: '#ccc' }}
                          onChange={(e) => handleFaviconFileSelect(e.target.files?.[0])}
                        />
                        {(faviconPreviewUrl || logoState.faviconUrl) && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                            <img
                              src={resolveMediaUrl(faviconPreviewUrl || logoState.faviconUrl)}
                              alt="Favicon preview"
                              style={{ width: '24px', height: '24px', objectFit: 'contain', borderRadius: '4px' }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setLogoState({ ...logoState, faviconUrl: '' });
                                setFaviconFile(null);
                                setFaviconPreviewUrl('');
                              }}
                              style={{
                                background: 'rgba(231,76,60,0.15)',
                                border: '1px solid rgba(231,76,60,0.4)',
                                color: '#ff6b6b',
                                borderRadius: '6px',
                                padding: '2px 8px',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                              }}
                            >
                              Clear Favicon
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Live Multi-Context Previews */}
                    <div style={{ marginTop: '18px' }}>
                      <label className="preview-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                        <LuEye size={15} /> Live Brand Previews
                      </label>

                      {/* Dark Navbar Preview */}
                      <div
                        style={{
                          background: 'rgba(15, 10, 26, 0.92)',
                          border: '1px solid rgba(228,145,201,0.25)',
                          borderRadius: '12px',
                          padding: '14px 18px',
                          marginBottom: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {(logoPreviewUrl || logoState.url) && (
                            <img
                              src={resolveMediaUrl(logoPreviewUrl || logoState.url)}
                              alt={logoState.altText || 'Logo'}
                              style={{
                                width: `${logoState.size || 44}px`,
                                height: `${logoState.size || 44}px`,
                                objectFit: logoState.objectFit || 'cover',
                                borderRadius: getLogoBorderRadius(logoState),
                              }}
                            />
                          )}
                          {logoState.showBrandText !== false && (
                            <div>
                              <div style={{ color: 'var(--brand-pink)', fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.1 }}>
                                {logoState.brandName || 'RUH'}
                              </div>
                              <div style={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.75rem', letterSpacing: '1px' }}>
                                {logoState.brandSubtext || 'Dance Production'}
                              </div>
                            </div>
                          )}
                        </div>
                        <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase' }}>
                          Navbar Preview
                        </span>
                      </div>

                      {/* Light Background Preview */}
                      <div
                        style={{
                          background: '#f8f5fb',
                          border: '1px solid rgba(228,145,201,0.25)',
                          borderRadius: '12px',
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {(logoPreviewUrl || logoState.url) && (
                            <img
                              src={resolveMediaUrl(logoPreviewUrl || logoState.url)}
                              alt={logoState.altText || 'Logo'}
                              style={{
                                width: `${logoState.size || 44}px`,
                                height: `${logoState.size || 44}px`,
                                objectFit: logoState.objectFit || 'cover',
                                borderRadius: getLogoBorderRadius(logoState),
                              }}
                            />
                          )}
                          {logoState.showBrandText !== false && (
                            <div>
                              <div style={{ color: '#4B0082', fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.1 }}>
                                {logoState.brandName || 'RUH'}
                              </div>
                              <div style={{ color: '#722F37', fontSize: '0.75rem', letterSpacing: '1px' }}>
                                {logoState.brandSubtext || 'Dance Production'}
                              </div>
                            </div>
                          )}
                        </div>
                        <span style={{ fontSize: '0.7rem', color: '#6b5b7b', textTransform: 'uppercase' }}>
                          Light Preview
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Right Column: Edit Brand Text, Shape, Size, Fit & Placements */}
                <section className="management-card-premium gallery-config-card">
                  <div className="section-header-flex">
                    <div className="title-stack">
                      <h3>Edit Logo & Brand Appearance</h3>
                      <span className="subtitle">Customize typography, shape, sizing & where logos appear</span>
                    </div>
                  </div>

                  <div className="card-body-content" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div className="input-stack">
                        <label>Brand Name</label>
                        <input
                          type="text"
                          className="modal-form-input"
                          value={logoState.brandName || ''}
                          onChange={(e) => setLogoState({ ...logoState, brandName: e.target.value })}
                          placeholder="RUH"
                        />
                      </div>
                      <div className="input-stack">
                        <label>Brand Subtext</label>
                        <input
                          type="text"
                          className="modal-form-input"
                          value={logoState.brandSubtext || ''}
                          onChange={(e) => setLogoState({ ...logoState, brandSubtext: e.target.value })}
                          placeholder="Dance Production"
                        />
                      </div>
                    </div>

                    <div className="input-stack">
                      <label>Logo Alt Text (Accessibility & SEO)</label>
                      <input
                        type="text"
                        className="modal-form-input"
                        value={logoState.altText || ''}
                        onChange={(e) => setLogoState({ ...logoState, altText: e.target.value })}
                        placeholder="RUH Dance Production Logo"
                      />
                    </div>

                    {/* Shape Selector */}
                    <div className="input-stack">
                      <label>Logo Shape</label>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                        {[
                          { id: 'square', label: 'Square' },
                          { id: 'rounded', label: 'Rounded' },
                          { id: 'circle', label: 'Circle' },
                        ].map((opt) => {
                          const active = logoState.shape === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setLogoState({ ...logoState, shape: opt.id })}
                              style={{
                                flex: 1,
                                padding: '8px 12px',
                                borderRadius: '8px',
                                border: active ? '1px solid #E491C9' : '1px solid rgba(255,255,255,0.12)',
                                background: active ? 'rgba(228,145,201,0.2)' : 'rgba(255,255,255,0.04)',
                                color: active ? '#fff' : '#bbb',
                                fontWeight: active ? 700 : 500,
                                cursor: 'pointer',
                              }}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {logoState.shape === 'rounded' && (
                      <div className="input-stack">
                        <label>Corner Radius: {logoState.borderRadius ?? 8}px</label>
                        <input
                          type="range"
                          min="0"
                          max="32"
                          value={logoState.borderRadius ?? 8}
                          onChange={(e) => setLogoState({ ...logoState, borderRadius: Number(e.target.value) })}
                        />
                      </div>
                    )}

                    <div className="input-stack">
                      <label>Header Logo Size: {logoState.size || 44}px</label>
                      <input
                        type="range"
                        min="28"
                        max="80"
                        value={logoState.size || 44}
                        onChange={(e) => setLogoState({ ...logoState, size: Number(e.target.value) })}
                      />
                    </div>

                    {/* Image Fit */}
                    <div className="input-stack">
                      <label>Image Fit</label>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                        {[
                          { id: 'cover', label: 'Cover (Fill Frame)' },
                          { id: 'contain', label: 'Contain (Full Logo)' },
                        ].map((fitOpt) => {
                          const active = (logoState.objectFit || 'cover') === fitOpt.id;
                          return (
                            <button
                              key={fitOpt.id}
                              type="button"
                              onClick={() => setLogoState({ ...logoState, objectFit: fitOpt.id })}
                              style={{
                                flex: 1,
                                padding: '8px 12px',
                                borderRadius: '8px',
                                border: active ? '1px solid #E491C9' : '1px solid rgba(255,255,255,0.12)',
                                background: active ? 'rgba(228,145,201,0.2)' : 'rgba(255,255,255,0.04)',
                                color: active ? '#fff' : '#bbb',
                                fontWeight: active ? 700 : 500,
                                cursor: 'pointer',
                              }}
                            >
                              {fitOpt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Visibility Checkboxes */}
                    <div
                      style={{
                        background: 'rgba(0,0,0,0.22)',
                        padding: '14px',
                        borderRadius: '10px',
                        border: '1px solid rgba(255,255,255,0.08)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <label style={{ color: '#E491C9', fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>
                        Logo Placements & Display
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#eee', cursor: 'pointer', margin: 0 }}>
                        <input
                          type="checkbox"
                          checked={logoState.showBrandText !== false}
                          onChange={(e) => setLogoState({ ...logoState, showBrandText: e.target.checked })}
                        />
                        Show Brand Name & Subtext next to Logo in Navbar
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#eee', cursor: 'pointer', margin: 0 }}>
                        <input
                          type="checkbox"
                          checked={logoState.showInLoader !== false}
                          onChange={(e) => setLogoState({ ...logoState, showInLoader: e.target.checked })}
                        />
                        Show Logo in Page Loading Screen
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#eee', cursor: 'pointer', margin: 0 }}>
                        <input
                          type="checkbox"
                          checked={logoState.showInAdminSidebar !== false}
                          onChange={(e) => setLogoState({ ...logoState, showInAdminSidebar: e.target.checked })}
                        />
                        Show Logo in Admin Sidebar
                      </label>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '6px' }}>
                      <button type="submit" className="save-btn-premium" style={{ flex: 2, minWidth: '200px' }} disabled={isSavingLogo}>
                        <LuSave size={16} style={{ marginRight: '6px' }} />
                        {isSavingLogo
                          ? (logoUploadProgress > 0 && logoUploadProgress < 100
                              ? `Uploading... ${logoUploadProgress}%`
                              : 'Saving Logo...')
                          : 'Save Logo Settings'}
                      </button>
                      <button
                        type="button"
                        className="save-btn-premium"
                        style={{ flex: 1, minWidth: '150px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white' }}
                        onClick={handleResetLogo}
                      >
                        <LuRotateCcw size={15} style={{ marginRight: '6px' }} /> Reset to Default
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'Purpose & Vision' && (
          <div className="admin-content-main fade-in">
            <section className="management-card-premium" style={{ width: '100%' }}>
              <div className="section-header-flex">
                <div className="title-stack">
                  <h3>Purpose &amp; Vision Editor</h3>
                  <span className="subtitle" style={{ color: 'var(--brand-pink)' }}>
                    Edit the headings, descriptions, bullet points, and quote shown on the public Purpose &amp; Vision page.
                  </span>
                </div>
              </div>

              <form onSubmit={handleSavePurposeVision} style={{ marginTop: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                  <div className="settings-group" style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <h6 style={{ color: 'var(--brand-pink)', marginBottom: '14px', fontWeight: 'bold' }}>Page Header &amp; Quote</h6>
                    <FormGroup>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem' }}>Page Title</Label>
                      <Input
                        className="modal-form-input"
                        required
                        value={purposeVisionState.pageTitle}
                        onChange={(e) => setPurposeVisionState({ ...purposeVisionState, pageTitle: e.target.value })}
                      />
                    </FormGroup>
                    <FormGroup>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem' }}>Page Subtitle</Label>
                      <Input
                        type="textarea"
                        rows="3"
                        className="modal-form-input"
                        required
                        value={purposeVisionState.pageSubtitle}
                        onChange={(e) => setPurposeVisionState({ ...purposeVisionState, pageSubtitle: e.target.value })}
                      />
                    </FormGroup>
                    <FormGroup style={{ marginBottom: 0 }}>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem' }}>Bottom Quote</Label>
                      <Input
                        className="modal-form-input"
                        value={purposeVisionState.quote}
                        onChange={(e) => setPurposeVisionState({ ...purposeVisionState, quote: e.target.value })}
                      />
                    </FormGroup>
                  </div>

                  {/* Purpose Card Editor */}
                  <div className="settings-group" style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(228,145,201,0.18)' }}>
                    <h6 style={{ color: 'var(--brand-pink)', marginBottom: '14px', fontWeight: 'bold' }}>Our Purpose Card</h6>
                    <FormGroup>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem' }}>Section Title</Label>
                      <Input
                        className="modal-form-input"
                        required
                        value={purposeVisionState.purposeTitle}
                        onChange={(e) => setPurposeVisionState({ ...purposeVisionState, purposeTitle: e.target.value })}
                      />
                    </FormGroup>
                    <FormGroup>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem' }}>Description</Label>
                      <Input
                        type="textarea"
                        rows="3"
                        className="modal-form-input"
                        required
                        value={purposeVisionState.purposeDescription}
                        onChange={(e) => setPurposeVisionState({ ...purposeVisionState, purposeDescription: e.target.value })}
                      />
                    </FormGroup>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem', margin: 0 }}>Purpose Key Points</Label>
                      <button
                        type="button"
                        onClick={() => handleAddPurposeVisionPoint('purposePoints')}
                        style={{
                          padding: '4px 10px',
                          fontSize: '0.75rem',
                          borderRadius: '8px',
                          background: 'rgba(228,145,201,0.14)',
                          border: '1px solid rgba(228,145,201,0.35)',
                          color: 'var(--brand-pink)',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <LuPlus size={13} /> Add Point
                      </button>
                    </div>
                    {purposeVisionState.purposePoints.map((pt, idx) => (
                      <div key={`pv-purpose-${idx}`} style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                          <Input
                            className="modal-form-input"
                            placeholder="Point Title"
                            value={pt.title}
                            onChange={(e) => handlePurposeVisionPointChange('purposePoints', idx, 'title', e.target.value)}
                            style={{ marginBottom: 0 }}
                          />
                          {purposeVisionState.purposePoints.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemovePurposeVisionPoint('purposePoints', idx)}
                              style={{ background: 'rgba(231,76,60,0.15)', border: '1px solid rgba(231,76,60,0.4)', color: '#ff6b6b', borderRadius: '6px', padding: '0 10px', cursor: 'pointer' }}
                              title="Remove point"
                            >
                              <LuTrash2 size={14} />
                            </button>
                          )}
                        </div>
                        <Input
                          type="textarea"
                          rows="2"
                          className="modal-form-input"
                          placeholder="Point Description"
                          value={pt.description}
                          onChange={(e) => handlePurposeVisionPointChange('purposePoints', idx, 'description', e.target.value)}
                          style={{ marginBottom: 0 }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Vision Card Editor */}
                  <div className="settings-group" style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(228,145,201,0.18)' }}>
                    <h6 style={{ color: 'var(--brand-pink)', marginBottom: '14px', fontWeight: 'bold' }}>Our Vision Card</h6>
                    <FormGroup>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem' }}>Section Title</Label>
                      <Input
                        className="modal-form-input"
                        required
                        value={purposeVisionState.visionTitle}
                        onChange={(e) => setPurposeVisionState({ ...purposeVisionState, visionTitle: e.target.value })}
                      />
                    </FormGroup>
                    <FormGroup>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem' }}>Description</Label>
                      <Input
                        type="textarea"
                        rows="3"
                        className="modal-form-input"
                        required
                        value={purposeVisionState.visionDescription}
                        onChange={(e) => setPurposeVisionState({ ...purposeVisionState, visionDescription: e.target.value })}
                      />
                    </FormGroup>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <Label style={{ color: '#ddd', fontSize: '0.85rem', margin: 0 }}>Vision Key Points</Label>
                      <button
                        type="button"
                        onClick={() => handleAddPurposeVisionPoint('visionPoints')}
                        style={{
                          padding: '4px 10px',
                          fontSize: '0.75rem',
                          borderRadius: '8px',
                          background: 'rgba(228,145,201,0.14)',
                          border: '1px solid rgba(228,145,201,0.35)',
                          color: 'var(--brand-pink)',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <LuPlus size={13} /> Add Point
                      </button>
                    </div>
                    {purposeVisionState.visionPoints.map((pt, idx) => (
                      <div key={`pv-vision-${idx}`} style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                          <Input
                            className="modal-form-input"
                            placeholder="Point Title"
                            value={pt.title}
                            onChange={(e) => handlePurposeVisionPointChange('visionPoints', idx, 'title', e.target.value)}
                            style={{ marginBottom: 0 }}
                          />
                          {purposeVisionState.visionPoints.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemovePurposeVisionPoint('visionPoints', idx)}
                              style={{ background: 'rgba(231,76,60,0.15)', border: '1px solid rgba(231,76,60,0.4)', color: '#ff6b6b', borderRadius: '6px', padding: '0 10px', cursor: 'pointer' }}
                              title="Remove point"
                            >
                              <LuTrash2 size={14} />
                            </button>
                          )}
                        </div>
                        <Input
                          type="textarea"
                          rows="2"
                          className="modal-form-input"
                          placeholder="Point Description"
                          value={pt.description}
                          onChange={(e) => handlePurposeVisionPointChange('visionPoints', idx, 'description', e.target.value)}
                          style={{ marginBottom: 0 }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <PageMediaManager
                    media={purposeVisionState.media || []}
                    onChange={(nextMedia) => setPurposeVisionState({ ...purposeVisionState, media: nextMedia })}
                    title="Purpose & Vision Photos & Videos"
                  />
                </div>

                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                  <button type="submit" className="save-btn-premium" style={{ flex: 2, minWidth: '220px' }} disabled={isSavingPurposeVision}>
                    <LuSave size={15} style={{ marginRight: '6px' }} />
                    {isSavingPurposeVision ? 'Saving Purpose & Vision...' : 'Save Purpose & Vision'}
                  </button>
                  <button
                    type="button"
                    className="save-btn-premium"
                    style={{ flex: 1, minWidth: '160px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white' }}
                    onClick={handleResetPurposeVision}
                  >
                    <LuRotateCcw size={15} style={{ marginRight: '6px' }} /> Reset to Default
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {activeTab === 'Master Page' && (
          <div className="admin-content-main fade-in">
            <MasterPageAdmin
              initialContent={masterPageState}
              onSaved={(updated) => setMasterPageState(mergeMasterPage(updated))}
            />
          </div>
        )}

        {activeTab === 'About' && (
          <div className="admin-content-main fade-in">
            <AboutPageAdmin
              initialContent={aboutPageState}
              onSaved={(updated) => setAboutPageState(mergeAboutPage(updated))}
            />
          </div>
        )}

        {activeTab === 'DMT Page' && (
          <div className="admin-content-main fade-in">
            <section className="management-card-premium" style={{ width: '100%' }}>
              <div className="section-header-flex">
                <div className="title-stack">
                  <h3>DMT Page Editor (Text, Photos &amp; Videos)</h3>
                  <span className="subtitle" style={{ color: 'var(--typo-body-muted, var(--brand-pink))' }}>
                    Customize DMT page headings and upload photos or videos to showcase on the Dance Movement Therapy page.
                  </span>
                </div>
              </div>

              <form onSubmit={handleSaveDmtPage} style={{ marginTop: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                  <FormGroup>
                    <Label style={{ fontSize: '0.85rem' }}>Eyebrow Label</Label>
                    <Input className="modal-form-input" value={dmtPageState.eyebrow} onChange={(e) => setDmtPageState({ ...dmtPageState, eyebrow: e.target.value })} />
                  </FormGroup>
                  <FormGroup>
                    <Label style={{ fontSize: '0.85rem' }}>Hero Title</Label>
                    <Input className="modal-form-input" value={dmtPageState.heroTitle} onChange={(e) => setDmtPageState({ ...dmtPageState, heroTitle: e.target.value })} />
                  </FormGroup>
                  <FormGroup>
                    <Label style={{ fontSize: '0.85rem' }}>Hero Quote</Label>
                    <Input className="modal-form-input" value={dmtPageState.heroQuote} onChange={(e) => setDmtPageState({ ...dmtPageState, heroQuote: e.target.value })} />
                  </FormGroup>
                  <FormGroup>
                    <Label style={{ fontSize: '0.85rem' }}>What is DMT Title</Label>
                    <Input className="modal-form-input" value={dmtPageState.whatTitle} onChange={(e) => setDmtPageState({ ...dmtPageState, whatTitle: e.target.value })} />
                  </FormGroup>
                  <FormGroup>
                    <Label style={{ fontSize: '0.85rem' }}>Benefits Section Title</Label>
                    <Input className="modal-form-input" value={dmtPageState.benefitsTitle} onChange={(e) => setDmtPageState({ ...dmtPageState, benefitsTitle: e.target.value })} />
                  </FormGroup>
                  <FormGroup>
                    <Label style={{ fontSize: '0.85rem' }}>Formats Section Title</Label>
                    <Input className="modal-form-input" value={dmtPageState.formatsTitle} onChange={(e) => setDmtPageState({ ...dmtPageState, formatsTitle: e.target.value })} />
                  </FormGroup>
                </div>

                <div
                  style={{
                    background: 'rgba(0,0,0,0.2)',
                    padding: '18px',
                    borderRadius: '12px',
                    border: '1px solid rgba(228,145,201,0.22)',
                    marginTop: '14px',
                    marginBottom: '14px'
                  }}
                >
                  <h6 style={{ color: 'var(--typo-h3, var(--brand-pink))', margin: '0 0 12px 0', fontWeight: 700 }}>
                    DMT Page Background (Image or Video)
                  </h6>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', alignItems: 'end' }}>
                    <div>
                      <Label style={{ fontSize: '0.8rem' }}>Upload Background Image / Video</Label>
                      <div>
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
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: 600
                          }}
                        >
                          <LuUpload size={15} />
                          Choose Background File
                          <input
                            type="file"
                            accept="image/*,video/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files && e.target.files[0];
                              if (!file) return;
                              try {
                                const token = localStorage.getItem('token');
                                const headers = token ? { Authorization: `Bearer ${token}` } : {};
                                const fd = new FormData();
                                fd.append('media', file);
                                const isVid = file.type.startsWith('video/');
                                let uploadedUrl = '';
                                let uploadedType = isVid ? 'video' : 'image';
                                try {
                                  const res = await axios.post('https://ruh-dance-project.onrender.com/api/settings/upload-media', fd, {
                                    headers,
                                    timeout: 120000
                                  });
                                  if (res.data?.success && res.data?.url) {
                                    uploadedUrl = res.data.url;
                                    uploadedType = res.data.mediaType || uploadedType;
                                  }
                                } catch (primaryErr) {
                                  if (primaryErr.response?.status === 404) {
                                    const fallbackFd = new FormData();
                                    fallbackFd.append('title', file.name || 'DMT Background');
                                    fallbackFd.append('description', 'DMT Hero Background');
                                    fallbackFd.append('type', isVid ? 'video' : 'photo');
                                    fallbackFd.append('media', file);
                                    const fallbackRes = await axios.post('https://ruh-dance-project.onrender.com/api/gallery', fallbackFd, {
                                      headers,
                                      timeout: 120000
                                    });
                                    uploadedUrl = fallbackRes.data?.data?.mediaUrl || fallbackRes.data?.url || '';
                                  } else {
                                    throw primaryErr;
                                  }
                                }
                                if (uploadedUrl) {
                                  setDmtPageState((prev) => ({
                                    ...prev,
                                    heroBackgroundUrl: uploadedUrl,
                                    heroBackgroundType: uploadedType
                                  }));
                                }
                              } catch (err) {
                                alert(err.response?.data?.message || err.message || 'Background upload failed.');
                              } finally {
                                e.target.value = '';
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <FormGroup style={{ marginBottom: 0 }}>
                      <Label style={{ fontSize: '0.8rem' }}>Background Type</Label>
                      <Input
                        type="select"
                        className="modal-form-input"
                        value={dmtPageState.heroBackgroundType || 'image'}
                        onChange={(e) => setDmtPageState({ ...dmtPageState, heroBackgroundType: e.target.value })}
                      >
                        <option value="image">Image</option>
                        <option value="video">Video</option>
                      </Input>
                    </FormGroup>
                    <FormGroup style={{ marginBottom: 0 }}>
                      <Label style={{ fontSize: '0.8rem' }}>Or Paste Background URL</Label>
                      <Input
                        className="modal-form-input"
                        placeholder="https://..."
                        value={dmtPageState.heroBackgroundUrl || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          const isVid = /\.(mp4|webm|mov|avi|mkv)(\?.*)?$/i.test(val) || val.toLowerCase().includes('/video/');
                          setDmtPageState({
                            ...dmtPageState,
                            heroBackgroundUrl: val,
                            heroBackgroundType: isVid ? 'video' : (dmtPageState.heroBackgroundType || 'image')
                          });
                        }}
                      />
                    </FormGroup>
                    {dmtPageState.heroBackgroundUrl && (
                      <div>
                        <button
                          type="button"
                          className="save-btn-premium"
                          style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.45)', padding: '9px 14px' }}
                          onClick={() => setDmtPageState({ ...dmtPageState, heroBackgroundUrl: '', heroBackgroundType: 'image' })}
                        >
                          Clear Background
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <PageMediaManager
                  media={dmtPageState.media || []}
                  onChange={(nextMedia) => setDmtPageState({ ...dmtPageState, media: nextMedia })}
                  title="DMT Page Photos & Videos"
                />

                <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
                  <button type="submit" className="save-btn-premium" disabled={isSavingDmtPage}>
                    <LuSave size={15} style={{ marginRight: '6px' }} />
                    {isSavingDmtPage ? 'Saving DMT Page...' : 'Save DMT Page'}
                  </button>
                  <button
                    type="button"
                    className="save-btn-premium"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)' }}
                    onClick={() => setDmtPageState(mergeDmtPage(DEFAULT_DMT_PAGE))}
                  >
                    <LuRotateCcw size={15} style={{ marginRight: '6px' }} /> Reset Default
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* --- GALLERY MODAL --- */}
      <Modal isOpen={showGalleryModal} toggle={() => setShowGalleryModal(false)} centered className="dark-modal">
        <ModalHeader toggle={() => setShowGalleryModal(false)}>
          {editingGalleryItem ? 'Edit Gallery Item' : 'Add New Gallery Item'}
        </ModalHeader>
        <Form onSubmit={handleSaveGallery}>
          <ModalBody>
            <FormGroup>
              <Label>Title *</Label>
              <Input className="modal-form-input" required value={galleryFormData.title} onChange={e => setGalleryFormData({...galleryFormData, title: e.target.value})} placeholder="e.g. Kathak Performance" />
            </FormGroup>
            <FormGroup>
              <Label>Description</Label>
              <Input type="textarea" className="modal-form-input" value={galleryFormData.description} onChange={e => setGalleryFormData({...galleryFormData, description: e.target.value})} placeholder="Brief caption..." />
            </FormGroup>
            <FormGroup>
              <Label>Media Type</Label>
              <Input type="select" className="modal-form-input" value={galleryFormData.type} onChange={e => setGalleryFormData({...galleryFormData, type: e.target.value})}>
                <option value="photo">📸 Photo</option>
                <option value="video">🎬 Video</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label>Category</Label>
              <Input
                type="select"
                className="modal-form-input"
                value={isAddingCustomCategory ? '__add_new__' : (galleryFormData.category || 'Uncategorized')}
                onChange={e => {
                  const val = e.target.value;
                  if (val === '__add_new__') {
                    setIsAddingCustomCategory(true);
                    setNewCustomCategory('');
                  } else {
                    setIsAddingCustomCategory(false);
                    setGalleryFormData({ ...galleryFormData, category: val });
                  }
                }}
              >
                {galleryCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="__add_new__">+ Add New Category...</option>
              </Input>
              {isAddingCustomCategory && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <Input
                    className="modal-form-input"
                    value={newCustomCategory}
                    onChange={e => setNewCustomCategory(e.target.value)}
                    placeholder="Enter new category name..."
                    autoFocus
                  />
                  <Button
                    type="button"
                    className="add-btn"
                    style={{ whiteSpace: 'nowrap' }}
                    onClick={() => {
                      const trimmed = newCustomCategory.trim();
                      if (!trimmed) {
                        alert('Please enter a category name.');
                        return;
                      }
                      if (!galleryCategories.includes(trimmed)) {
                        setCustomGalleryCategories(prev => [...prev, trimmed]);
                      }
                      setGalleryFormData({ ...galleryFormData, category: trimmed });
                      setIsAddingCustomCategory(false);
                      setNewCustomCategory('');
                    }}
                  >
                    Add
                  </Button>
                  <Button
                    type="button"
                    color="secondary"
                    outline
                    onClick={() => {
                      setIsAddingCustomCategory(false);
                      setNewCustomCategory('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </FormGroup>

            {/* Dual upload option */}
            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
              <Label style={{ color: '#E491C9', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>📁 Upload File</Label>
              <Input
                type="file"
                accept={galleryFormData.type === 'video' ? 'video/*' : 'image/*'}
                onChange={e => {
                  setGalleryFile(e.target.files[0]);
                  setGalleryFormData({...galleryFormData, mediaUrl: ''});
                }}
              />
              {galleryFile && <small style={{ color: '#aaa', display: 'block', marginTop: '6px' }}>✅ File selected: {galleryFile.name}</small>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0', color: 'rgba(255,255,255,0.3)' }}>
              <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>OR</span>
              <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px' }}>
              <Label style={{ color: '#E491C9', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>🔗 Direct URL</Label>
              <Input
                className="modal-form-input"
                value={galleryFormData.mediaUrl}
                onChange={e => {
                  setGalleryFormData({...galleryFormData, mediaUrl: e.target.value});
                  if (e.target.value) setGalleryFile(null);
                }}
                placeholder="https://res.cloudinary.com/... or any direct media URL"
              />
              <small style={{ color: '#aaa', marginTop: '5px', display: 'block' }}>Paste a Cloudinary, CDN, or direct image/video link.</small>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button type="submit" className="save-btn-premium">Save Item</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* --- SIGNATURE MODALS --- */}
      <Modal isOpen={showSignatureModal} toggle={() => setShowSignatureModal(false)} centered className="dark-modal">
        <ModalHeader toggle={() => setShowSignatureModal(false)}>
          {editingSignature ? 'Edit Screen photo' : 'Add New Screen photo'}
        </ModalHeader>
        <Form onSubmit={handleSaveSignature}>
          <ModalBody>
            <FormGroup>
              <Label>Title</Label>
              <Input 
                className="modal-form-input" 
                required value={signatureFormData.title} 
                onChange={e => setSignatureFormData({...signatureFormData, title: e.target.value})} 
              />
            </FormGroup>
            <FormGroup>
              <Label>Description</Label>
              <Input 
                type="textarea" 
                className="modal-form-input" 
                required value={signatureFormData.description} 
                onChange={e => setSignatureFormData({...signatureFormData, description: e.target.value})} 
              />
            </FormGroup>
            
            {/* Performance Video — File OR URL */}
            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '15px', marginBottom: '12px' }}>
              <Label style={{ color: '#E491C9', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>🎬 Performance Video</Label>
              <Input 
                type="file" 
                accept="video/*"
                onChange={e => {
                  setNewSignatureVideoFile(e.target.files[0]);
                  setSignatureFormData({...signatureFormData, videoUrl: ''});
                }} 
              />
              <small style={{ color: 'rgba(255,255,255,0.5)', display: 'block', marginTop: '4px', marginBottom: '10px' }}>Upload MP4/WebM file</small>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0', color: 'rgba(255,255,255,0.3)' }}>
                <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>OR PASTE URL</span>
                <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
              </div>
              
              <Input
                className="modal-form-input"
                placeholder="https://res.cloudinary.com/... (direct .mp4 URL)"
                value={signatureFormData.videoUrl}
                onChange={e => {
                  setSignatureFormData({...signatureFormData, videoUrl: e.target.value});
                  if (e.target.value) setNewSignatureVideoFile(null);
                }}
              />

              {(newSignatureVideoFile || signatureFormData.videoUrl) && (
                <div className="mt-2 p-2" style={{ background: '#000', borderRadius: '8px', textAlign: 'center' }}>
                  <video 
                    autoPlay loop muted controls 
                    style={{ maxHeight: '150px', maxWidth: '100%' }}
                    src={newSignatureVideoFile ? URL.createObjectURL(newSignatureVideoFile) : resolveMediaUrl(signatureFormData.videoUrl)}
                  />
                </div>
              )}
            </div>

            {/* Preview Image — File OR URL */}
            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '15px' }}>
              <Label style={{ color: '#E491C9', fontWeight: 'bold', display: 'block', marginBottom: '10px' }}>📸 Preview Image</Label>
              <Input 
                type="file" 
                accept="image/*"
                onChange={e => setNewSignatureImageFile(e.target.files[0])} 
              />
              <small style={{ color: 'rgba(255,255,255,0.5)', display: 'block', marginTop: '4px', marginBottom: '10px' }}>Upload image file</small>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0', color: 'rgba(255,255,255,0.3)' }}>
                <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>OR PASTE URL</span>
                <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }} />
              </div>

              <Input
                className="modal-form-input"
                placeholder="https://res.cloudinary.com/... (direct image URL)"
                value={signatureFormData.imageUrl || ''}
                onChange={e => setSignatureFormData({...signatureFormData, imageUrl: e.target.value})}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" type="submit" className="modal-btn" disabled={isSavingSignature}>
              {isSavingSignature
                ? (signatureUploadProgress > 0 && signatureUploadProgress < 100
                    ? `Uploading... ${signatureUploadProgress}%`
                    : 'Processing...')
                : 'Save'}
            </Button>
            <Button color="secondary" onClick={() => setShowSignatureModal(false)} className="modal-btn-cancel" disabled={isSavingSignature}>Cancel</Button>
          </ModalFooter>
        </Form>
      </Modal>

      {/* --- PRODUCTION MODALS --- */}
      {editingProd && (
        <div className="PROD-MODAL-OVERLAY">
          <div className="PROD-MODAL-CONTENT">
            <h2 className="PROD-MODAL-TITLE">Edit Production</h2>
            <div className="PROD-MODAL-PREVIEW">
              <img 
                src={resolveMediaUrl(editFormData.image)} 
                alt="Preview" 
                style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '8px' }}
              />
            </div>
            <form onSubmit={handleUpdateProduction} className="PROD-MODAL-FORM">
              <input type="text" required value={editFormData.year} onChange={e => setEditFormData({...editFormData, year: e.target.value})} placeholder="Year" />
              <input type="text" required value={editFormData.title} onChange={e => setEditFormData({...editFormData, title: e.target.value})} placeholder="Title" />
              <textarea value={editFormData.subtitle} onChange={e => setEditFormData({...editFormData, subtitle: e.target.value})} placeholder="Subtitle" />
              <textarea value={editFormData.description || ''} onChange={e => setEditFormData({...editFormData, description: e.target.value})} placeholder="Full Description (Optional)" />
              <div className="PROD-MODAL-UPLOAD">
                <label>Change Image (Choose File):</label>
                <input type="file" accept="image/*" onChange={e => setNewImageFile(e.target.files[0])} />
                <div style={{marginTop: '10px'}}>
                  <label>Or Paste Image URL:</label>
                  <input type="text" value={editFormData.image} onChange={e => setEditFormData({...editFormData, image: e.target.value})} placeholder="https://..." style={{width: '100%', padding: '8px', background: '#333', border: '1px solid #555', color: 'white'}} />
                </div>
              </div>
              <div className="PROD-MODAL-UPLOAD">
                <label>Production Video (Optional File):</label>
                <input type="file" accept="video/*" onChange={e => setEditProdVideoFile(e.target.files[0])} />
                <div style={{marginTop: '10px'}}>
                  <label>Or Paste Video URL:</label>
                  <input type="text" value={editFormData.videoUrl || ''} onChange={e => setEditFormData({...editFormData, videoUrl: e.target.value})} placeholder="https://..." style={{width: '100%', padding: '8px', background: '#333', border: '1px solid #555', color: 'white'}} />
                </div>
              </div>
              <div className="PROD-MODAL-ACTIONS">
                <button type="submit" className="PROD-SAVE-BTN">Save</button>
                <button type="button" className="PROD-CANCEL-BTN" onClick={() => setEditingProd(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddProdModal && (
        <div className="PROD-MODAL-OVERLAY">
          <div className="PROD-MODAL-CONTENT">
            <h2 className="PROD-MODAL-TITLE">Add Production</h2>
            <form onSubmit={handleAddProduction} className="PROD-MODAL-FORM">
              <input type="text" required value={newProdFormData.year} onChange={e => setNewProdFormData({...newProdFormData, year: e.target.value})} placeholder="Year (e.g. 2026)" />
              <input type="text" required value={newProdFormData.title} onChange={e => setNewProdFormData({...newProdFormData, title: e.target.value})} placeholder="Title of Production" />
              <textarea required value={newProdFormData.subtitle} onChange={e => setNewProdFormData({...newProdFormData, subtitle: e.target.value})} placeholder="Brief subtitle or tagline" />
              <textarea value={newProdFormData.description || ''} onChange={e => setNewProdFormData({...newProdFormData, description: e.target.value})} placeholder="Full description (Optional)" />
              <div className="PROD-MODAL-UPLOAD">
                <label>Cover Image (Choose File):</label>
                <input type="file" accept="image/*" onChange={e => setAddProdImageFile(e.target.files[0])} />
                <div style={{marginTop: '10px'}}>
                  <label>Or Paste Image URL:</label>
                  <input type="text" value={newProdFormData.image} onChange={e => setNewProdFormData({...newProdFormData, image: e.target.value})} placeholder="https://..." style={{width: '100%', padding: '8px', background: '#333', border: '1px solid #555', color: 'white'}} />
                </div>
              </div>
              <div className="PROD-MODAL-UPLOAD">
                <label>Production Video (Optional File):</label>
                <input type="file" accept="video/*" onChange={e => setNewProdVideoFile(e.target.files[0])} />
                <div style={{marginTop: '10px'}}>
                  <label>Or Paste Video URL:</label>
                  <input type="text" value={newProdFormData.videoUrl || ''} onChange={e => setNewProdFormData({...newProdFormData, videoUrl: e.target.value})} placeholder="https://..." style={{width: '100%', padding: '8px', background: '#333', border: '1px solid #555', color: 'white'}} />
                </div>
              </div>
              <div className="PROD-MODAL-ACTIONS">
                <button type="submit" className="PROD-SAVE-BTN">Create</button>
                <button type="button" className="PROD-CANCEL-BTN" onClick={() => setShowAddProdModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- STYLE MODAL --- */}
      {showStyleModal && (
        <div className="modal-overlay">
          <div className="modal-content add-instructor-modal">
            <div className="modal-header">
              <h2 className="modal-title">{editingStyle ? 'Edit Dance Style' : 'Add Dance Style'}</h2>
              <LuX className="close-icon" onClick={() => setShowStyleModal(false)} />
            </div>
            <form onSubmit={handleSaveStyle} className="modal-form-grid">
              <input className="modal-form-input" style={{ gridColumn: '1 / -1' }} placeholder="Style Name (e.g., Kathak)" required value={styleFormData.name} onChange={e => setStyleFormData({...styleFormData, name: e.target.value})} />
              
              <select className="modal-form-input" style={{ gridColumn: '1 / -1' }} value={styleFormData.category} required onChange={e => setStyleFormData({...styleFormData, category: e.target.value})}>
                <option value="Classical">Classical</option>
                <option value="Contemporary">Contemporary</option>
                <option value="Folk">Folk</option>
                <option value="Jazz">Jazz</option>
                <option value="Ballet">Ballet</option>
              </select>
              
              <input 
                className="modal-form-input" 
                style={{ gridColumn: '1 / -1' }} 
                placeholder="Performance Video URL (YouTube/Direct Link)" 
                value={styleFormData.videoUrl} 
                onChange={e => setStyleFormData({...styleFormData, videoUrl: e.target.value})} 
              />
              
              <div style={{ gridColumn: '1 / -1', background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '8px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#E491C9', fontSize: '0.9rem', fontWeight: 'bold' }}>Style Image</label>
                <input type="file" style={{ color: 'white', marginBottom: '10px' }} onChange={e => setNewStyleImageFile(e.target.files[0])} />
                <input 
                  className="modal-form-input" 
                  placeholder="Or Paste Image URL (https://...)" 
                  value={styleFormData.image} 
                  onChange={e => setStyleFormData({...styleFormData, image: e.target.value})} 
                />
              </div>

              <textarea className="modal-form-input" style={{ gridColumn: '1 / -1', minHeight: '100px', resize: 'vertical' }} placeholder="Detailed description of the style" required value={styleFormData.description} onChange={e => setStyleFormData({...styleFormData, description: e.target.value})}></textarea>
              <div className="modal-buttons-grid" style={{ gridColumn: '1 / -1' }}>
                <button type="submit" className="btn-modal save">Save Style</button>
                <button type="button" className="btn-modal cancel" onClick={() => setShowStyleModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- INSTRUCTOR MODAL --- */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content add-instructor-modal" style={{ maxWidth: '480px', padding: '30px' }}>
            <div className="modal-header" style={{ marginBottom: '15px' }}>
              <h2 className="modal-title" style={{ fontSize: '1.5rem', marginBottom: '0' }}>Add New Instructor</h2>
              <LuX className="close-icon" onClick={() => setShowAddModal(false)} />
            </div>
            <form onSubmit={handleAddInstructor} className="modal-form-grid">
              <input className="modal-form-input" placeholder="Full Name" required value={newInstructor.fullName} onChange={e => setNewInstructor({...newInstructor, fullName: e.target.value})} />
              <input className="modal-form-input" type="email" placeholder="Email Address" required value={newInstructor.email} onChange={e => setNewInstructor({...newInstructor, email: e.target.value})} />
              <input className="modal-form-input" type="password" placeholder="Initial Password" required value={newInstructor.password} onChange={e => setNewInstructor({...newInstructor, password: e.target.value})} />
              <div className="form-row-split">
                <input className="modal-form-input" type="number" placeholder="Age" required value={newInstructor.age} onChange={e => setNewInstructor({...newInstructor, age: e.target.value})} />
                <select className="modal-form-input modal-select" value={newInstructor.gender} onChange={e => setNewInstructor({...newInstructor, gender: e.target.value})} required>
                  <option value="" disabled>Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <input className="modal-form-input" placeholder="Expertise (e.g. Kathak, Bharatanatyam)" required value={newInstructor.danceStyle} onChange={e => setNewInstructor({...newInstructor, danceStyle: e.target.value})} />
              <input className="modal-form-input" type="tel" placeholder="Phone Number" required value={newInstructor.phone} onChange={e => setNewInstructor({...newInstructor, phone: e.target.value})} />
              
              <div style={{ gridColumn: '1 / -1', background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '8px', marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#E491C9', fontSize: '0.9rem', fontWeight: 'bold' }}>Profile Photo</label>
                <input type="file" style={{ color: 'white', marginBottom: '10px' }} onChange={e => setNewInstructorPhoto(e.target.files[0])} />
                <input 
                  className="modal-form-input" 
                  placeholder="Or Paste Photo URL (https://...)" 
                  value={newInstructor.profilePhoto} 
                  onChange={e => setNewInstructor({...newInstructor, profilePhoto: e.target.value})} 
                />
              </div>
              <div className="modal-buttons-grid" style={{ gridColumn: '1 / -1' }}>
                <button type="submit" className="btn-modal save">Save Instructor</button>
                <button type="button" className="btn-modal cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT INSTRUCTOR MODAL --- */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content add-instructor-modal" style={{ maxWidth: '480px', padding: '30px' }}>
            <div className="modal-header" style={{ marginBottom: '15px' }}>
              <h2 className="modal-title" style={{ fontSize: '1.5rem', marginBottom: '0' }}>Edit Instructor</h2>
              <LuX className="close-icon" onClick={() => { setShowEditModal(false); setEditingInstructor(null); }} />
            </div>
            <form onSubmit={handleSaveInstructorEdit} className="modal-form-grid">
              <input className="modal-form-input" placeholder="Full Name" required value={editInstructorData.fullName} onChange={e => setEditInstructorData({...editInstructorData, fullName: e.target.value})} />
              
              <div className="form-row-split">
                <input className="modal-form-input" type="number" placeholder="Age" required value={editInstructorData.age} onChange={e => setEditInstructorData({...editInstructorData, age: e.target.value})} />
                <select className="modal-form-input modal-select" value={editInstructorData.gender} onChange={e => setEditInstructorData({...editInstructorData, gender: e.target.value})} required>
                  <option value="" disabled>Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <input className="modal-form-input" placeholder="Expertise (e.g. Kathak, Bharatanatyam)" required value={editInstructorData.danceStyle} onChange={e => setEditInstructorData({...editInstructorData, danceStyle: e.target.value})} />
              <input className="modal-form-input" type="tel" placeholder="Phone Number" required value={editInstructorData.phone} onChange={e => setEditInstructorData({...editInstructorData, phone: e.target.value})} />
              <textarea className="modal-form-input" placeholder="Bio" style={{ gridColumn: '1 / -1', minHeight: '80px', resize: 'vertical' }} value={editInstructorData.bio} onChange={e => setEditInstructorData({...editInstructorData, bio: e.target.value})}></textarea>
              
              <div style={{ gridColumn: '1 / -1', background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '8px', marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#E491C9', fontSize: '0.9rem', fontWeight: 'bold' }}>Profile Photo</label>
                <input type="file" style={{ color: 'white', marginBottom: '10px' }} onChange={e => setEditInstructorPhoto(e.target.files[0])} />
                <input 
                  className="modal-form-input" 
                  placeholder="Or Paste Photo URL (https://...)" 
                  value={editInstructorData.profilePhoto} 
                  onChange={e => setEditInstructorData({...editInstructorData, profilePhoto: e.target.value})} 
                />
              </div>
              <div className="modal-buttons-grid" style={{ gridColumn: '1 / -1' }}>
                <button type="submit" className="btn-modal save">Update Instructor</button>
                <button type="button" className="btn-modal cancel" onClick={() => { setShowEditModal(false); setEditingInstructor(null); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- GURU MODAL --- */}
      {showGuruModal && (
        <div className="modal-overlay">
          <div className="modal-content add-instructor-modal">
            <div className="modal-header">
              <h2 className="modal-title">{editingGuru ? 'Edit Guru' : 'Add Guru'}</h2>
              <LuX className="close-icon" onClick={() => setShowGuruModal(false)} />
            </div>
            <form onSubmit={handleSaveGuru} className="modal-form-grid">
              <input className="modal-form-input" style={{ gridColumn: '1 / -1' }} placeholder="Guru Name" required value={guruFormData.name} onChange={e => setGuruFormData({...guruFormData, name: e.target.value})} />
              <input className="modal-form-input" style={{ gridColumn: '1 / -1' }} placeholder="Dance Style (e.g., Kathak)" required value={guruFormData.style} onChange={e => setGuruFormData({...guruFormData, style: e.target.value})} />
              <input className="modal-form-input" style={{ gridColumn: '1 / -1' }} placeholder="Instagram Link (Optional)" value={guruFormData.instagram} onChange={e => setGuruFormData({...guruFormData, instagram: e.target.value})} />
              
              <div style={{ gridColumn: '1 / -1', background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '8px' }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#E491C9', fontSize: '0.9rem', fontWeight: 'bold' }}>Guru Image</label>
                <input type="file" style={{ color: 'white', marginBottom: '10px' }} onChange={e => setNewGuruImageFile(e.target.files[0])} />
                <input 
                  className="modal-form-input" 
                  placeholder="Or Paste Image URL (https://...)" 
                  value={guruFormData.image} 
                  onChange={e => setGuruFormData({...guruFormData, image: e.target.value})} 
                />
              </div>

              <textarea className="modal-form-input" style={{ gridColumn: '1 / -1', minHeight: '100px', resize: 'vertical' }} placeholder="Detailed description" required value={guruFormData.description} onChange={e => setGuruFormData({...guruFormData, description: e.target.value})}></textarea>
              <div className="modal-buttons-grid" style={{ gridColumn: '1 / -1' }}>
                <button type="submit" className="btn-modal save">Save Guru</button>
                <button type="button" className="btn-modal cancel" onClick={() => setShowGuruModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminDashboard;

