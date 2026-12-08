export const DEFAULT_MASTER_PAGE = {
  heroTitle: 'RUH',
  heroSubtitle: 'DANCE PRODUCTION',
  heroButtonText: 'Join Now',
  soulEyebrow: 'RUH DANCE PRODUCTION',
  soulBoldTitle: 'LANGUAGE YOUR',
  soulItalicTitle: 'soul already knows.',
  soulLeftParagraph:
    'At RUH, technique becomes instinct and movement becomes expression. We make space for dancers to explore, build confidence and find a voice that is entirely their own.',
  soulRightParagraph:
    'From first steps to stage-ready stories, every class is an invitation to move with intention and leave transformed.',
  soulImageUrl: '',
  signatureTitle: 'Signature Performances',
  signatureSubtitle: 'A glimpse into our breathtaking choreography and award-winning productions.',
  gurusTitle: 'Gurus',
  gurusSubtitle:
    'These are brief profiles of the Gurus who form the bedrock of our productions. Their journeys and passion are a lighthouse, eternally illuminating a path towards the revival of Indian art forms.',
  gurusEmptyText: 'Gurus will appear here soon.',
  testimonialsBadge: 'TESTIMONIALS',
  testimonialsTitle: 'What Students Say',
  testimonialsSubtitle:
    'Hear from our students who transformed their dance journey and found their true expression.',
  comparisonTitle: 'Why Choose Ruh Dance?',
  comparisonSubtitle:
    'See how our holistic approach to dance education stands out from the rest.',
  comparisonFeatureHeader: 'Features',
  comparisonOtherHeader: 'Other Academies',
  comparisonRuhHeader: 'Ruh Dance Academy',
  comparisonFeatures: [
    { name: 'Professional Industry Trainers', ruh: true, other: false },
    { name: 'Live Stage Performances', ruh: true, other: false },
    { name: 'Dance Movement Therapy (DMT)', ruh: true, other: false },
    { name: 'Flexible Timings', ruh: true, other: true },
    { name: 'Personalized Attention', ruh: true, other: false },
    { name: 'Certified Programs', ruh: true, other: false }
  ],
  marqueeItems: ['Semi-Classical', 'Ballet', 'Bollywood', 'Hip-Hop', 'Contemporary'],
  modernHeroTitle: 'Where Classical Meets Modern Expression',
  modernHeroDescription:
    'Blending timeless traditions with contemporary innovation to create a language that transcends words.',
  modernHeroButtonText: 'Begin Your Journey →',
  faqTitle: 'Frequently Asked Questions',
  faqs: [
    {
      question: 'What types of dance classes do you offer?',
      answer:
        'We offer a diverse range of styles including Semi-Classical, Ballet, Bollywood, Hip-Hop, and Contemporary. We also specialize in Dance Movement Therapy (DMT) for emotional and mental well-being.'
    },
    {
      question: 'What are the fees and payment structures?',
      answer:
        'Our fees vary depending on the chosen dance style and the duration of the course. We offer flexible monthly and quarterly packages. For specific pricing, please reach out via our Inquiry Form or contact our studio directly.'
    },
    {
      question: 'Do you provide opportunities for stage performances?',
      answer:
        'Absolutely! We believe the stage is where the soul speaks. We organize major annual productions and regular showcase events where every student gets the opportunity to perform professionally.'
    },
    {
      question: 'How do I participate in Dance Movement Therapy (DMT)?',
      answer:
        'DMT sessions can be booked directly through the Student Dashboard once you are registered. We offer both group workshops and personalized one-on-one sessions focused on healing.'
    },
    {
      question: 'How do I register or join?',
      answer:
        "You can click the 'Join Now' button on our homepage to submit an inquiry, or create an account directly through the 'Sign In' portal. Once registered, you will get access to the Student Dashboard."
    }
  ],
  inquiryModalTitle: 'Join the Journey',
  inquirySubmitButtonText: 'Submit Inquiry'
};

export const MASTER_PAGE_CACHE_KEY = 'ruh_master_page';

export const mergeMasterPage = (incoming) => {
  if (!incoming || typeof incoming !== 'object') {
    return {
      ...DEFAULT_MASTER_PAGE,
      comparisonFeatures: DEFAULT_MASTER_PAGE.comparisonFeatures.map((f) => ({ ...f })),
      marqueeItems: [...DEFAULT_MASTER_PAGE.marqueeItems],
      faqs: DEFAULT_MASTER_PAGE.faqs.map((f) => ({ ...f }))
    };
  }

  return {
    ...DEFAULT_MASTER_PAGE,
    ...incoming,
    comparisonFeatures:
      Array.isArray(incoming.comparisonFeatures) && incoming.comparisonFeatures.length > 0
        ? incoming.comparisonFeatures.map((f) => ({
            name: f?.name ?? '',
            ruh: f?.ruh !== undefined ? Boolean(f.ruh) : true,
            other: f?.other !== undefined ? Boolean(f.other) : false
          }))
        : DEFAULT_MASTER_PAGE.comparisonFeatures.map((f) => ({ ...f })),
    marqueeItems:
      Array.isArray(incoming.marqueeItems) && incoming.marqueeItems.length > 0
        ? incoming.marqueeItems.map((item) => String(item ?? ''))
        : [...DEFAULT_MASTER_PAGE.marqueeItems],
    faqs:
      Array.isArray(incoming.faqs) && incoming.faqs.length > 0
        ? incoming.faqs.map((f) => ({
            question: f?.question ?? '',
            answer: f?.answer ?? ''
          }))
        : DEFAULT_MASTER_PAGE.faqs.map((f) => ({ ...f }))
  };
};

export const getCachedMasterPage = () => {
  try {
    const raw = localStorage.getItem(MASTER_PAGE_CACHE_KEY);
    return raw ? mergeMasterPage(JSON.parse(raw)) : mergeMasterPage();
  } catch {
    return mergeMasterPage();
  }
};

export const cacheMasterPage = (data) => {
  const merged = mergeMasterPage(data);
  try {
    localStorage.setItem(MASTER_PAGE_CACHE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('ruh-master-page-updated', { detail: merged }));
  return merged;
};
