import { resolveMediaUrl } from './media';

export const DEFAULT_LOGO = {
  url: 'https://i.pinimg.com/1200x/b3/3a/8e/b33a8edcb3ff5e4b4faeab6e4551ddfa.jpg',
  brandName: 'RUH',
  brandSubtext: 'Dance Production',
  altText: 'RUH Dance Production Logo',
  shape: 'rounded', // 'square' | 'rounded' | 'circle'
  size: 44,
  borderRadius: 8,
  objectFit: 'cover', // 'cover' | 'contain'
  showBrandText: false,
  showInLoader: true,
  showInAdminSidebar: true,
  faviconUrl: ''
};

export const mergeLogoSettings = (raw) => {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_LOGO };
  }
  return {
    ...DEFAULT_LOGO,
    ...raw,
    size: Number(raw.size) > 0 ? Number(raw.size) : DEFAULT_LOGO.size,
    borderRadius:
      raw.borderRadius !== undefined && raw.borderRadius !== null && raw.borderRadius !== ''
        ? Number(raw.borderRadius)
        : DEFAULT_LOGO.borderRadius,
    showBrandText: raw.showBrandText !== undefined ? Boolean(raw.showBrandText) : DEFAULT_LOGO.showBrandText,
    showInLoader: raw.showInLoader !== undefined ? Boolean(raw.showInLoader) : DEFAULT_LOGO.showInLoader,
    showInAdminSidebar:
      raw.showInAdminSidebar !== undefined ? Boolean(raw.showInAdminSidebar) : DEFAULT_LOGO.showInAdminSidebar
  };
};

export const getLogoBorderRadius = (logo) => {
  if (!logo) return '8px';
  if (logo.shape === 'circle') return '50%';
  if (logo.shape === 'square') return '0px';
  const r = Number(logo.borderRadius);
  return `${Number.isFinite(r) ? r : 8}px`;
};

export const getCachedLogoSettings = () => {
  try {
    const cached = JSON.parse(localStorage.getItem('ruh_logo') || 'null');
    return mergeLogoSettings(cached);
  } catch (e) {
    return { ...DEFAULT_LOGO };
  }
};

export const applyLogoSideEffects = (rawLogo) => {
  const merged = mergeLogoSettings(rawLogo);
  try {
    localStorage.setItem('ruh_logo', JSON.stringify(merged));
  } catch (e) {}

  if (typeof document !== 'undefined') {
    const titleText = [merged.brandName, merged.brandSubtext].filter(Boolean).join(' ').trim();
    if (titleText) {
      document.title = titleText;
    }

    // Update browser tab favicon if faviconUrl or logo url is provided
    const iconHref = resolveMediaUrl(merged.faviconUrl || merged.url);
    if (iconHref) {
      let iconLink = document.querySelector("link[rel~='icon']");
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.href = iconHref;

      const appleLink = document.querySelector("link[rel='apple-touch-icon']");
      if (appleLink) appleLink.href = iconHref;
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ruh-logo-updated', { detail: merged }));
  }
  return merged;
};
