const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
  homeVideoUrl: {
    type: String,
    default: 'https://cdn.pixabay.com/video/2021/08/11/84687-587889617_tiny.mp4' // Default placeholder
  },
  logo: {
    url: {
      type: String,
      default: 'https://i.pinimg.com/1200x/b3/3a/8e/b33a8edcb3ff5e4b4faeab6e4551ddfa.jpg'
    },
    brandName: { type: String, default: 'RUH' },
    brandSubtext: { type: String, default: 'Dance Production' },
    altText: { type: String, default: 'RUH Dance Production Logo' },
    shape: { type: String, enum: ['square', 'rounded', 'circle'], default: 'rounded' },
    size: { type: Number, default: 44 },
    borderRadius: { type: Number, default: 8 },
    objectFit: { type: String, enum: ['cover', 'contain'], default: 'cover' },
    showBrandText: { type: Boolean, default: true },
    showInLoader: { type: Boolean, default: true },
    showInAdminSidebar: { type: Boolean, default: true },
    faviconUrl: { type: String, default: '' }
  },
  theme: {
    wine: { type: String, default: '#722F37' },
    brandPurple: { type: String, default: '#982598' },
    brandPink: { type: String, default: '#E491C9' },
    darkNavy: { type: String, default: '#15173D' },
    deepPurple: { type: String, default: '#4B0082' },
    lightPurple: { type: String, default: '#D8BFD8' },
    lightGray: { type: String, default: '#F1E9E9' }
  },
  typography: {
    fontDisplay: { type: String, default: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" },
    fontSubheading: { type: String, default: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" },
    fontBody: { type: String, default: "'DM Sans', 'Inter', system-ui, sans-serif" },
    colorH1: { type: String, default: '#E491C9' },
    colorH2: { type: String, default: '#E491C9' },
    colorH3: { type: String, default: '#D4A0E8' },
    colorH4: { type: String, default: '#C8B8F0' },
    colorBody: { type: String, default: '#E8E0F0' },
    colorBodyMuted: { type: String, default: '#B3A6C4' },
    colorAccent: { type: String, default: '#E491C9' }
  },
  savedThemes: [
    {
      id: { type: String },
      name: { type: String, required: true },
      colors: {
        wine: { type: String },
        brandPurple: { type: String },
        brandPink: { type: String },
        darkNavy: { type: String },
        deepPurple: { type: String },
        lightPurple: { type: String },
        lightGray: { type: String }
      },
      createdAt: { type: Date, default: Date.now }
    }
  ],
  previousTheme: {
    name: { type: String },
    colors: {
      wine: { type: String },
      brandPurple: { type: String },
      brandPink: { type: String },
      darkNavy: { type: String },
      deepPurple: { type: String },
      lightPurple: { type: String },
      lightGray: { type: String }
    },
    savedAt: { type: Date, default: Date.now }
  },
  purposeVision: {
    pageTitle: { type: String, default: 'Purpose & Vision' },
    pageSubtitle: {
      type: String,
      default: 'At RUH Dance Production, we believe that movement is the ultimate language of the soul. We are committed to bridging the profound heritage of classical arts with the dynamic pulse of modern expression.'
    },
    purposeTitle: { type: String, default: 'Our Purpose' },
    purposeDescription: {
      type: String,
      default: 'Our fundamental purpose is to cultivate a secure, centralized sanctuary for the dance community where artistry meets cutting-edge technology. We exist to simplify the logistics of learning so that our students can focus entirely on their creative evolution.'
    },
    purposePoints: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, required: true }
        }
      ],
      default: [
        {
          title: 'Empowering Instructors',
          description: 'Equipping our world-class choreographers with professional tools to seamlessly manage schedules, curate routines, and independently interact with students in real-time.'
        },
        {
          title: 'Student-Centric Interface',
          description: 'Offering a digital ecosystem where students easily explore disciplines like Kathak and Ballet, track their progress, and enroll in masterclasses effortlessly.'
        },
        {
          title: 'Preserving Authenticity',
          description: 'Upholding the sacred, rigorous traditions of classical Indian arts while rendering them highly accessible through modern full-stack web platforms and contemporary pedagogy.'
        }
      ]
    },
    visionTitle: { type: String, default: 'Our Vision' },
    visionDescription: {
      type: String,
      default: 'We envision an expansive global future where geographic limitations disappear. RUH is destined to be a beacon of artistic excellence, intertwining technological innovation with the raw emotion of physical performance.'
    },
    visionPoints: {
      type: [
        {
          title: { type: String, required: true },
          description: { type: String, required: true }
        }
      ],
      default: [
        {
          title: 'Global Virtual Productions',
          description: 'Expanding our digital reach by hosting monumental virtual dance showcases, allowing dancers across the world to participate and witness our annual productions.'
        },
        {
          title: 'Tech-Integrated Academy',
          description: 'Operating a premier MERN stack architecture that guarantees enterprise-grade data security, student privacy, and lightning-fast streaming for digital tutorials.'
        },
        {
          title: 'A Legacy of Excellence',
          description: 'Cementing the "RUH" name as the gold standard in dance education—synonymous with discipline, cultural reverence, and boundless creative freedom.'
        }
      ]
    },
    quote: {
      type: String,
      default: '“To dance is to be out of yourself. Larger, more beautiful, more powerful.”'
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', SettingsSchema);
