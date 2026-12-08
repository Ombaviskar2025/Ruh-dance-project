export const DEFAULT_PURPOSE_VISION = {
  pageTitle: 'Purpose & Vision',
  pageSubtitle:
    'At RUH Dance Production, we believe that movement is the ultimate language of the soul. We are committed to bridging the profound heritage of classical arts with the dynamic pulse of modern expression.',
  purposeTitle: 'Our Purpose',
  purposeDescription:
    'Our fundamental purpose is to cultivate a secure, centralized sanctuary for the dance community where artistry meets cutting-edge technology. We exist to simplify the logistics of learning so that our students can focus entirely on their creative evolution.',
  purposePoints: [
    {
      title: 'Empowering Instructors',
      description:
        'Equipping our world-class choreographers with professional tools to seamlessly manage schedules, curate routines, and independently interact with students in real-time.'
    },
    {
      title: 'Student-Centric Interface',
      description:
        'Offering a digital ecosystem where students easily explore disciplines like Kathak and Ballet, track their progress, and enroll in masterclasses effortlessly.'
    },
    {
      title: 'Preserving Authenticity',
      description:
        'Upholding the sacred, rigorous traditions of classical Indian arts while rendering them highly accessible through modern full-stack web platforms and contemporary pedagogy.'
    }
  ],
  visionTitle: 'Our Vision',
  visionDescription:
    'We envision an expansive global future where geographic limitations disappear. RUH is destined to be a beacon of artistic excellence, intertwining technological innovation with the raw emotion of physical performance.',
  visionPoints: [
    {
      title: 'Global Virtual Productions',
      description:
        'Expanding our digital reach by hosting monumental virtual dance showcases, allowing dancers across the world to participate and witness our annual productions.'
    },
    {
      title: 'Tech-Integrated Academy',
      description:
        'Operating a premier MERN stack architecture that guarantees enterprise-grade data security, student privacy, and lightning-fast streaming for digital tutorials.'
    },
    {
      title: 'A Legacy of Excellence',
      description:
        'Cementing the "RUH" name as the gold standard in dance education—synonymous with discipline, cultural reverence, and boundless creative freedom.'
    }
  ],
  quote: '“To dance is to be out of yourself. Larger, more beautiful, more powerful.”',
  media: []
};

export const mergePurposeVision = (incoming) => {
  if (!incoming || typeof incoming !== 'object') {
    return {
      ...DEFAULT_PURPOSE_VISION,
      purposePoints: DEFAULT_PURPOSE_VISION.purposePoints.map((p) => ({ ...p })),
      visionPoints: DEFAULT_PURPOSE_VISION.visionPoints.map((p) => ({ ...p }))
    };
  }
  return {
    ...DEFAULT_PURPOSE_VISION,
    ...incoming,
    purposePoints: Array.isArray(incoming.purposePoints) && incoming.purposePoints.length > 0
      ? incoming.purposePoints.map((p) => ({ title: p.title || '', description: p.description || '' }))
      : DEFAULT_PURPOSE_VISION.purposePoints.map((p) => ({ ...p })),
    visionPoints: Array.isArray(incoming.visionPoints) && incoming.visionPoints.length > 0
      ? incoming.visionPoints.map((p) => ({ title: p.title || '', description: p.description || '' }))
      : DEFAULT_PURPOSE_VISION.visionPoints.map((p) => ({ ...p })),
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
