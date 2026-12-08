export const DEFAULT_ABOUT_PAGE = {
  heroTitle: 'The Story of Ruh',
  heroDescription:
    '"Ruh" (Soul) was founded in 2026 with a singular vision: to bridge the gap between technical dance excellence and emotional healing. We don\'t just teach steps; we teach the language of the soul.',
  visionTitle: 'Our Vision',
  visionDescription:
    'To become a global sanctuary where dance is recognized as a primary tool for artistic expression and mental well-being.',
  missionTitle: 'Our Mission',
  missionDescription:
    'Empowering dancers through Dance Movement Therapy (DMT) and world-class production standards to tell stories that matter.',
  valuesTitle: 'Our Core Values',
  coreValues: ['Authenticity', 'Inclusivity', 'Healing', 'Excellence'],
  founderTitle: 'Meet Your Founder',
  founderDescription:
    'Share your founder\'s story, artistic journey, and vision for Ruh Dance Production here.',
  founderMedia: [],
  sectionOrder: ['hero', 'visionMission', 'founder', 'values', 'media'],
  media: []
};

export const ABOUT_PAGE_CACHE_KEY = 'ruh_about_page';

const DEFAULT_SECTION_ORDER = ['hero', 'visionMission', 'founder', 'values', 'media'];

const normalizeMediaList = (list) =>
  Array.isArray(list)
    ? list
        .filter((item) => item && item.url)
        .map((item) => ({
          url: String(item.url),
          mediaType: item.mediaType === 'video' ? 'video' : 'image',
          caption: String(item.caption || '')
        }))
    : [];

const normalizeSectionOrder = (order) => {
  if (!Array.isArray(order) || order.length === 0) return [...DEFAULT_SECTION_ORDER];
  const valid = order.filter((key) => DEFAULT_SECTION_ORDER.includes(key));
  const missing = DEFAULT_SECTION_ORDER.filter((key) => !valid.includes(key));
  return [...valid, ...missing];
};

export const mergeAboutPage = (incoming) => {
  if (!incoming || typeof incoming !== 'object') {
    return {
      ...DEFAULT_ABOUT_PAGE,
      coreValues: [...DEFAULT_ABOUT_PAGE.coreValues],
      founderMedia: [],
      sectionOrder: [...DEFAULT_SECTION_ORDER]
    };
  }
  return {
    ...DEFAULT_ABOUT_PAGE,
    ...incoming,
    coreValues:
      Array.isArray(incoming.coreValues) && incoming.coreValues.length > 0
        ? incoming.coreValues.map((v) => String(v ?? ''))
        : [...DEFAULT_ABOUT_PAGE.coreValues],
    founderMedia: normalizeMediaList(incoming.founderMedia),
    sectionOrder: normalizeSectionOrder(incoming.sectionOrder),
    media: normalizeMediaList(incoming.media)
  };
};

export const getCachedAboutPage = () => {
  try {
    const raw = localStorage.getItem(ABOUT_PAGE_CACHE_KEY);
    return raw ? mergeAboutPage(JSON.parse(raw)) : mergeAboutPage();
  } catch {
    return mergeAboutPage();
  }
};

export const cacheAboutPage = (data) => {
  const merged = mergeAboutPage(data);
  try {
    localStorage.setItem(ABOUT_PAGE_CACHE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('ruh-about-page-updated', { detail: merged }));
  return merged;
};
