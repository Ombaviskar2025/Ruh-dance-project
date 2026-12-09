const Settings = require('../models/Settings');
const upload = require('../middleware/multer');

exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.status(200).json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error', error: err.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    const getUploadedFile = (fieldName) => {
      if (Array.isArray(req.files)) {
        return req.files.find((f) => f.fieldname === fieldName);
      }
      return req.files && req.files[fieldName] && req.files[fieldName][0];
    };

    const videoFile = req.file || getUploadedFile('homeVideoUrl');
    if (videoFile) {
      // Upload video/image to Cloudinary / GridFS
      settings.homeVideoUrl = await upload.saveMedia(videoFile.buffer, videoFile.originalname, videoFile.mimetype);
    } else if (req.body.homeVideoUrl) {
      settings.homeVideoUrl = req.body.homeVideoUrl;
    }

    const logoFile = getUploadedFile('logoFile');
    const faviconFile = getUploadedFile('faviconFile');

    if (req.body.logo !== undefined || logoFile || faviconFile) {
      let logoObj = {};
      if (req.body.logo !== undefined) {
        logoObj = req.body.logo;
        if (typeof logoObj === 'string') {
          try {
            logoObj = JSON.parse(logoObj);
          } catch (e) {
            console.error('Logo JSON parsing failed', e);
            logoObj = {};
          }
        }
      }

      const currentLogo = settings.logo && typeof settings.logo.toObject === 'function'
        ? settings.logo.toObject()
        : (settings.logo || {});
      const mergedLogo = { ...currentLogo, ...logoObj };

      if (logoFile) {
        mergedLogo.url = await upload.saveMedia(logoFile.buffer, logoFile.originalname, logoFile.mimetype);
      }
      if (faviconFile) {
        mergedLogo.faviconUrl = await upload.saveMedia(faviconFile.buffer, faviconFile.originalname, faviconFile.mimetype);
      }

      settings.logo = mergedLogo;
      settings.markModified('logo');
    }

    if (req.body.theme) {
      let themeObj = req.body.theme;
      if (typeof themeObj === 'string') {
        try {
          themeObj = JSON.parse(themeObj);
        } catch (e) {
          console.error('Theme JSON parsing failed', e);
        }
      }

      const themeColors = settings.theme ? settings.theme.toObject() : {};
      const mergedTheme = { ...themeColors, ...themeObj };

      if (!settings.theme) {
        settings.theme = {};
      }
      Object.keys(mergedTheme).forEach(key => {
        settings.theme[key] = mergedTheme[key];
      });

      settings.markModified('theme');
    }

    if (req.body.typography) {
      let typoObj = req.body.typography;
      if (typeof typoObj === 'string') {
        try {
          typoObj = JSON.parse(typoObj);
        } catch (e) {
          console.error('Typography JSON parsing failed', e);
        }
      }

      const typoProps = settings.typography ? settings.typography.toObject() : {};
      const mergedTypo = { ...typoProps, ...typoObj };

      if (!settings.typography) {
        settings.typography = {};
      }
      Object.keys(mergedTypo).forEach(key => {
        settings.typography[key] = mergedTypo[key];
      });

      settings.markModified('typography');
    }

    if (req.body.savedThemes !== undefined) {
      let savedThemesArr = req.body.savedThemes;
      if (typeof savedThemesArr === 'string') {
        try {
          savedThemesArr = JSON.parse(savedThemesArr);
        } catch (e) {
          console.error('Saved Themes JSON parsing failed', e);
        }
      }
      if (Array.isArray(savedThemesArr)) {
        settings.savedThemes = savedThemesArr;
        settings.markModified('savedThemes');
      }
    }

    if (req.body.previousTheme !== undefined) {
      let prevObj = req.body.previousTheme;
      if (typeof prevObj === 'string') {
        try {
          prevObj = JSON.parse(prevObj);
        } catch (e) {
          console.error('Previous Theme JSON parsing failed', e);
        }
      }
      if (prevObj && typeof prevObj === 'object') {
        settings.previousTheme = prevObj;
        settings.markModified('previousTheme');
      }
    }

    if (req.body.purposeVision !== undefined) {
      let pvObj = req.body.purposeVision;
      if (typeof pvObj === 'string') {
        try {
          pvObj = JSON.parse(pvObj);
        } catch (e) {
          console.error('Purpose & Vision JSON parsing failed', e);
        }
      }
      if (pvObj && typeof pvObj === 'object') {
        const currentPv = settings.purposeVision ? settings.purposeVision.toObject() : {};
        settings.purposeVision = { ...currentPv, ...pvObj };
        settings.markModified('purposeVision');
      }
    }

    if (req.body.masterPage !== undefined) {
      let mpObj = req.body.masterPage;
      if (typeof mpObj === 'string') {
        try {
          mpObj = JSON.parse(mpObj);
        } catch (e) {
          console.error('Master Page JSON parsing failed', e);
        }
      }
      if (mpObj && typeof mpObj === 'object') {
        const currentMp = settings.masterPage ? settings.masterPage.toObject() : {};
        settings.masterPage = { ...currentMp, ...mpObj };
        settings.markModified('masterPage');
      }
    }

    if (req.body.aboutPage !== undefined) {
      let aboutObj = req.body.aboutPage;
      if (typeof aboutObj === 'string') {
        try {
          aboutObj = JSON.parse(aboutObj);
        } catch (e) {
          console.error('About Page JSON parsing failed', e);
        }
      }
      if (aboutObj && typeof aboutObj === 'object') {
        const currentAbout = settings.aboutPage ? settings.aboutPage.toObject() : {};
        settings.aboutPage = { ...currentAbout, ...aboutObj };
        settings.markModified('aboutPage');
      }
    }

    if (req.body.dmtPage !== undefined) {
      let dmtObj = req.body.dmtPage;
      if (typeof dmtObj === 'string') {
        try {
          dmtObj = JSON.parse(dmtObj);
        } catch (e) {
          console.error('DMT Page JSON parsing failed', e);
        }
      }
      if (dmtObj && typeof dmtObj === 'object') {
        const currentDmt = settings.dmtPage ? settings.dmtPage.toObject() : {};
        settings.dmtPage = { ...currentDmt, ...dmtObj };
        settings.markModified('dmtPage');
      }
    }

    if (req.body.productionsPage !== undefined) {
      let prodPageObj = req.body.productionsPage;
      if (typeof prodPageObj === 'string') {
        try {
          prodPageObj = JSON.parse(prodPageObj);
        } catch (e) {
          console.error('Productions Page JSON parsing failed', e);
        }
      }
      if (prodPageObj && typeof prodPageObj === 'object') {
        const currentProdPage = settings.productionsPage ? settings.productionsPage.toObject() : {};
        settings.productionsPage = { ...currentProdPage, ...prodPageObj };
        settings.markModified('productionsPage');
      }
    }

    await settings.save();
    res.status(200).json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error', error: err.message });
  }
};

exports.uploadSettingsMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image or video file.' });
    }
    const url = await upload.saveMedia(req.file.buffer, req.file.originalname, req.file.mimetype);
    const mediaType = (req.file.mimetype || '').toLowerCase().startsWith('video/') ? 'video' : 'image';
    res.status(200).json({ success: true, url, mediaType });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Media upload failed', error: err.message });
  }
};
