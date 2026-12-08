export const DEFAULT_DMT_PAGE = {
  eyebrow: 'Therapeutic Movement',
  heroTitle: 'Dance Movement Therapy',
  heroQuote: '"Embodying the soul through mindful motion."',
  heroBackgroundUrl: '',
  heroBackgroundType: 'image',
  whatTitle: 'What is DMT?',
  benefitsTitle: 'How DMT Helps You',
  formatsTitle: 'Session Formats',
  media: []
};

export const DMT_PAGE_CACHE_KEY = 'ruh_dmt_page';

const normalizeMedia = (media) => {
  if (!Array.isArray(media)) return [];
  return media
    .filter((item) => item && item.url)
    .map((item) => ({
      url: String(item.url),
      mediaType: item.mediaType === 'video' ? 'video' : 'image',
      caption: String(item.caption || '')
    }));
};

export const mergeDmtPage = (incoming) => {
  if (!incoming || typeof incoming !== 'object') {
    return { ...DEFAULT_DMT_PAGE, media: [] };
  }
  return {
    ...DEFAULT_DMT_PAGE,
    ...incoming,
    media: normalizeMedia(incoming.media)
  };
};

export const getCachedDmtPage = () => {
  try {
    const raw = localStorage.getItem(DMT_PAGE_CACHE_KEY);
    return raw ? mergeDmtPage(JSON.parse(raw)) : mergeDmtPage();
  } catch {
    return mergeDmtPage();
  }
};

export const cacheDmtPage = (data) => {
  const merged = mergeDmtPage(data);
  try {
    localStorage.setItem(DMT_PAGE_CACHE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent('ruh-dmt-page-updated', { detail: merged }));
  return merged;
};
