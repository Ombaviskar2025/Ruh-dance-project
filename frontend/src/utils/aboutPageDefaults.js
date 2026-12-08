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
  media: []
};

export const ABOUT_PAGE_CACHE_KEY = 'ruh_about_page';

export const mergeAboutPage = (incoming) => {
  if (!incoming || typeof incoming !== 'object') {
    return {
      ...DEFAULT_ABOUT_PAGE,
      coreValues: [...DEFAULT_ABOUT_PAGE.coreValues]
    };
  }
  return {
    ...DEFAULT_ABOUT_PAGE,
    ...incoming,
    coreValues:
      Array.isArray(incoming.coreValues) && incoming.coreValues.length > 0
        ? incoming.coreValues.map((v) => String(v ?? ''))
        : [...DEFAULT_ABOUT_PAGE.coreValues],
    media: Array.isArray(incoming.media)
      ? incoming.media
          .filter((item) => item && item.url)
          .map((item) => ({
            url: String(item.url),
            mediaType: item.mediaType === 'video' ? 'video' : 'image',
            caption: String(item.caption || '')
          }))
      : []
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
