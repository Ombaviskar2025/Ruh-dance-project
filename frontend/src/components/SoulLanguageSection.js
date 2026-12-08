import React from 'react';
import soulDancerImg from '../assets/soul-dancer.webp';
import { DEFAULT_MASTER_PAGE } from '../utils/masterPageDefaults';
import InlineEditableText from './InlineEditableText';
import './SoulLanguageSection.css';

const SoulLanguageSection = ({ content, isEditable = false, onFieldChange }) => {
  const soulBoldTitle = content?.soulBoldTitle ?? DEFAULT_MASTER_PAGE.soulBoldTitle;
  const soulItalicTitle = content?.soulItalicTitle ?? DEFAULT_MASTER_PAGE.soulItalicTitle;
  const soulLeftParagraph = content?.soulLeftParagraph ?? DEFAULT_MASTER_PAGE.soulLeftParagraph;
  const soulRightParagraph = content?.soulRightParagraph ?? DEFAULT_MASTER_PAGE.soulRightParagraph;

  return (
    <section className="soul-language-section">
      <div className="soul-language-container">
        <div className="soul-language-copy">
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

          <div className="soul-paragraphs-grid">
            <InlineEditableText
              as="p"
              className="soul-paragraph"
              value={soulLeftParagraph}
              isEditable={isEditable}
              multiline
              onChange={(val) => onFieldChange && onFieldChange('soulLeftParagraph', val)}
            />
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
            src={soulDancerImg}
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
