/**
 * Resolves any image/video URL or path into a valid, absolute URL.
 * Handles:
 * - Empty, undefined, or invalid URLs (returns empty string)
 * - Absolute URLs (starts with http:// or https://)
 * - Relative paths with/without leading slashes (e.g. 'uploads/img.png' or '/uploads/img.png')
 * - Windows-style backslashes (e.g. 'uploads\\img.png')
 * 
 * @param {string} url The media URL or file path from the database.
 * @returns {string} The fully qualified absolute URL.
 */
export const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (typeof url !== 'string') return '';
  
  const trimmed = url.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  
  // Replace all backslashes with forward slashes and strip any leading slashes
  const normalizedPath = trimmed.replace(/\\/g, '/').replace(/^\//, '');
  
  return `https://ruh-dance-project.onrender.com/${normalizedPath}`;
};

export const getYouTubeId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
};

export const getVideoPosterUrl = (videoUrl, fallbackImageUrl = '') => {
  if (fallbackImageUrl) {
    return resolveMediaUrl(fallbackImageUrl);
  }
  const resolved = resolveMediaUrl(videoUrl);
  if (!resolved) return '';

  const ytId = getYouTubeId(resolved);
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }

  // Cloudinary video URLs serve an instant JPEG frame when extension is .jpg
  if (resolved.includes('res.cloudinary.com') && resolved.includes('/video/upload/')) {
    return resolved.replace(/\.(mp4|mov|webm|mkv|avi|m4v)(\?.*)?$/i, '.jpg');
  }

  return '';
};

export const getVideoPreviewSrc = (videoUrl) => {
  const resolved = resolveMediaUrl(videoUrl);
  if (!resolved) return '';
  if (getYouTubeId(resolved)) return resolved;
  return resolved.includes('#') ? resolved : `${resolved}#t=0.5`;
};
