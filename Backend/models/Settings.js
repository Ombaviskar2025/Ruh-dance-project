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
    },
    media: {
      type: [
        {
          url: { type: String, required: true },
          mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
          caption: { type: String, default: '' }
        }
      ],
      default: []
    }
  },
  masterPage: {
    heroTitle: { type: String, default: 'RUH' },
    heroSubtitle: { type: String, default: 'DANCE PRODUCTION' },
    heroButtonText: { type: String, default: 'Join Now' },
    soulEyebrow: { type: String, default: 'RUH DANCE PRODUCTION' },
    soulBoldTitle: { type: String, default: 'LANGUAGE YOUR' },
    soulItalicTitle: { type: String, default: 'soul already knows.' },
    soulLeftParagraph: {
      type: String,
      default:
        'At RUH, technique becomes instinct and movement becomes expression. We make space for dancers to explore, build confidence and find a voice that is entirely their own.'
    },
    soulRightParagraph: {
      type: String,
      default:
        'From first steps to stage-ready stories, every class is an invitation to move with intention and leave transformed.'
    },
    soulImageUrl: { type: String, default: '' },
    signatureTitle: { type: String, default: 'Signature Performances' },
    signatureSubtitle: {
      type: String,
      default: 'A glimpse into our breathtaking choreography and award-winning productions.'
    },
    gurusTitle: { type: String, default: 'Gurus' },
    gurusSubtitle: {
      type: String,
      default: 'These are brief profiles of the Gurus who form the bedrock of our productions. Their journeys and passion are a lighthouse, eternally illuminating a path towards the revival of Indian art forms.'
    },
    gurusEmptyText: { type: String, default: 'Gurus will appear here soon.' },
    testimonialsBadge: { type: String, default: 'TESTIMONIALS' },
    testimonialsTitle: { type: String, default: 'What Students Say' },
    testimonialsSubtitle: {
      type: String,
      default: 'Hear from our students who transformed their dance journey and found their true expression.'
    },
    comparisonTitle: { type: String, default: 'Why Choose Ruh Dance?' },
    comparisonSubtitle: {
      type: String,
      default: 'See how our holistic approach to dance education stands out from the rest.'
    },
    comparisonFeatureHeader: { type: String, default: 'Features' },
    comparisonOtherHeader: { type: String, default: 'Other Academies' },
    comparisonRuhHeader: { type: String, default: 'Ruh Dance Academy' },
    comparisonFeatures: {
      type: [
        {
          name: { type: String, required: true },
          ruh: { type: Boolean, default: true },
          other: { type: Boolean, default: false }
        }
      ],
      default: [
        { name: 'Professional Industry Trainers', ruh: true, other: false },
        { name: 'Live Stage Performances', ruh: true, other: false },
        { name: 'Dance Movement Therapy (DMT)', ruh: true, other: false },
        { name: 'Flexible Timings', ruh: true, other: true },
        { name: 'Personalized Attention', ruh: true, other: false },
        { name: 'Certified Programs', ruh: true, other: false }
      ]
    },
    marqueeItems: {
      type: [String],
      default: ['Semi-Classical', 'Ballet', 'Bollywood', 'Hip-Hop', 'Contemporary']
    },
    modernHeroTitle: { type: String, default: 'Where Classical Meets Modern Expression' },
    modernHeroDescription: {
      type: String,
      default: 'Blending timeless traditions with contemporary innovation to create a language that transcends words.'
    },
    modernHeroButtonText: { type: String, default: 'Begin Your Journey →' },
    faqTitle: { type: String, default: 'Frequently Asked Questions' },
    faqs: {
      type: [
        {
          question: { type: String, required: true },
          answer: { type: String, required: true }
        }
      ],
      default: [
        {
          question: 'What types of dance classes do you offer?',
          answer: 'We offer a diverse range of styles including Semi-Classical, Ballet, Bollywood, Hip-Hop, and Contemporary. We also specialize in Dance Movement Therapy (DMT) for emotional and mental well-being.'
        },
        {
          question: 'What are the fees and payment structures?',
          answer: 'Our fees vary depending on the chosen dance style and the duration of the course. We offer flexible monthly and quarterly packages. For specific pricing, please reach out via our Inquiry Form or contact our studio directly.'
        },
        {
          question: 'Do you provide opportunities for stage performances?',
          answer: 'Absolutely! We believe the stage is where the soul speaks. We organize major annual productions and regular showcase events where every student gets the opportunity to perform professionally.'
        },
        {
          question: 'How do I participate in Dance Movement Therapy (DMT)?',
          answer: 'DMT sessions can be booked directly through the Student Dashboard once you are registered. We offer both group workshops and personalized one-on-one sessions focused on healing.'
        },
        {
          question: 'How do I register or join?',
          answer: "You can click the 'Join Now' button on our homepage to submit an inquiry, or create an account directly through the 'Sign In' portal. Once registered, you will get access to the Student Dashboard."
        }
      ]
    },
    inquiryModalTitle: { type: String, default: 'Join the Journey' },
    inquirySubmitButtonText: { type: String, default: 'Submit Inquiry' }
  },
  aboutPage: {
    heroTitle: { type: String, default: 'The Story of Ruh' },
    heroDescription: {
      type: String,
      default:
        '"Ruh" (Soul) was founded in 2026 with a singular vision: to bridge the gap between technical dance excellence and emotional healing. We don\'t just teach steps; we teach the language of the soul.'
    },
    visionTitle: { type: String, default: 'Our Vision' },
    visionDescription: {
      type: String,
      default:
        'To become a global sanctuary where dance is recognized as a primary tool for artistic expression and mental well-being.'
    },
    missionTitle: { type: String, default: 'Our Mission' },
    missionDescription: {
      type: String,
      default:
        'Empowering dancers through Dance Movement Therapy (DMT) and world-class production standards to tell stories that matter.'
    },
    valuesTitle: { type: String, default: 'Our Core Values' },
    coreValues: {
      type: [String],
      default: ['Authenticity', 'Inclusivity', 'Healing', 'Excellence']
    },
    media: {
      type: [
        {
          url: { type: String, required: true },
          mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
          caption: { type: String, default: '' }
        }
      ],
      default: []
    }
  },
  dmtPage: {
    eyebrow: { type: String, default: 'Therapeutic Movement' },
    heroTitle: { type: String, default: 'Dance Movement Therapy' },
    heroQuote: { type: String, default: '"Embodying the soul through mindful motion."' },
    whatTitle: { type: String, default: 'What is DMT?' },
    benefitsTitle: { type: String, default: 'How DMT Helps You' },
    formatsTitle: { type: String, default: 'Session Formats' },
    media: {
      type: [
        {
          url: { type: String, required: true },
          mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
          caption: { type: String, default: '' }
        }
      ],
      default: []
    }
  },
  productionsPage: {
    pageTitle: { type: String, default: 'Stage Productions' },
    pageSubtitle: { type: String, default: 'WHERE STORYTELLING MEETS SPECTACLE' }
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', SettingsSchema);
