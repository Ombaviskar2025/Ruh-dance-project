import React from 'react';
import soulDancerImg from '../assets/soul-dancer.webp';
import { DEFAULT_MASTER_PAGE } from '../utils/masterPageDefaults';
import { resolveMediaUrl } from '../utils/media';
import InlineEditableText from './InlineEditableText';
import './SoulLanguageSection.css';

const SoulLanguageSection = ({ content, isEditable = false, onFieldChange }) => {
  const soulEyebrow = content?.soulEyebrow ?? DEFAULT_MASTER_PAGE.soulEyebrow;
  const soulBoldTitle = content?.soulBoldTitle ?? DEFAULT_MASTER_PAGE.soulBoldTitle;
  const soulItalicTitle = content?.soulItalicTitle ?? DEFAULT_MASTER_PAGE.soulItalicTitle;
  const soulLeftParagraph = content?.soulLeftParagraph ?? DEFAULT_MASTER_PAGE.soulLeftParagraph;
  const soulRightParagraph = content?.soulRightParagraph ?? DEFAULT_MASTER_PAGE.soulRightParagraph;
  const soulImageUrl = content?.soulImageUrl ? resolveMediaUrl(content.soulImageUrl) : soulDancerImg;

  return (
    <section className="soul-language-section">
      {/* Subtle editorial arc & wave accents matching the RUH editorial showcase */}
      <svg
        className="soul-bg-curve"
        viewBox="0 0 1200 700"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M 1200 0 C 900 120 760 320 690 560 L 1200 560 Z"
          fill="rgba(216, 198, 245, 0.28)"
        />
        <path
          d="M 1200 10 C 890 130 755 325 690 560"
          fill="none"
          stroke="var(--typo-accent, #d38e27)"
          strokeWidth="1.5"
          strokeOpacity="0.6"
        />
        <path
          d="M 0 540 C 260 660 720 670 1200 540 L 1200 700 L 0 700 Z"
          fill="rgba(205, 190, 242, 0.35)"
        />
        <path
          d="M 0 595 C 210 520 350 610 560 620"
          fill="none"
          stroke="var(--typo-accent, #d38e27)"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
      </svg>

      <div className="soul-language-container">
        <div className="soul-language-copy">
          <div className="soul-eyebrow-row">
            <span className="soul-eyebrow-line" aria-hidden="true" />
            <InlineEditableText
              as="span"
              className="soul-eyebrow-text"
              value={soulEyebrow}
              isEditable={isEditable}
              onChange={(val) => onFieldChange && onFieldChange('soulEyebrow', val)}
            />
          </div>

          <div className="soul-headline-wrap">
            <span className="soul-headline-bar" aria-hidden="true" />
            <div className="soul-editorial-headline">
              <InlineEditableText
                as="span"
                className="soul-bold-part"
                value={soulBoldTitle}
                isEditable={isEditable}
                onChange={(val) => onFieldChange && onFieldChange('soulBoldTitle', val)}
              />
              <InlineEditableText
                as="span"
                className="soul-italic-part"
                value={soulItalicTitle}
                isEditable={isEditable}
                onChange={(val) => onFieldChange && onFieldChange('soulItalicTitle', val)}
              />
            </div>
          </div>

          <div className="soul-paragraphs-grid">
            <InlineEditableText
              as="p"
              className="soul-paragraph"
              value={soulLeftParagraph}
              isEditable={isEditable}
              multiline
              onChange={(val) => onFieldChange && onFieldChange('soulLeftParagraph', val)}
            />
            <span className="soul-col-divider" aria-hidden="true" />
            <InlineEditableText
              as="p"
              className="soul-paragraph"
              value={soulRightParagraph}
              isEditable={isEditable}
              multiline
              onChange={(val) => onFieldChange && onFieldChange('soulRightParagraph', val)}
            />
          </div>
        </div>

        <div className="soul-model-frame">
          <img
            src={soulImageUrl}
            alt="RUH Dance Production Contemporary Dancer"
            className="soul-model-image"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};

export default SoulLanguageSection;
