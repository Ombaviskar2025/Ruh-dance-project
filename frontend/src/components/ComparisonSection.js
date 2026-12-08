import React from 'react';
import './ComparisonSection.css';
import { LuCheck, LuX } from 'react-icons/lu';
import { DEFAULT_MASTER_PAGE } from '../utils/masterPageDefaults';
import InlineEditableText from './InlineEditableText';

const ComparisonSection = ({ content, isEditable = false, onFieldChange, onComparisonFeatureChange }) => {
  const comparisonTitle = content?.comparisonTitle ?? DEFAULT_MASTER_PAGE.comparisonTitle;
  const comparisonSubtitle = content?.comparisonSubtitle ?? DEFAULT_MASTER_PAGE.comparisonSubtitle;
  const comparisonFeatureHeader = content?.comparisonFeatureHeader ?? DEFAULT_MASTER_PAGE.comparisonFeatureHeader;
  const comparisonOtherHeader = content?.comparisonOtherHeader ?? DEFAULT_MASTER_PAGE.comparisonOtherHeader;
  const comparisonRuhHeader = content?.comparisonRuhHeader ?? DEFAULT_MASTER_PAGE.comparisonRuhHeader;
  const features =
    Array.isArray(content?.comparisonFeatures) && content.comparisonFeatures.length > 0
      ? content.comparisonFeatures
      : DEFAULT_MASTER_PAGE.comparisonFeatures;

  const renderHighlightedTitle = (title) => {
    const idx = title.indexOf('Ruh Dance');
    if (idx === -1) return title;
    return (
      <>
        {title.slice(0, idx)}
        <span>Ruh Dance</span>
        {title.slice(idx + 'Ruh Dance'.length)}
      </>
    );
  };

  return (
    <section className="comparison-wrapper fade-in">
      {isEditable ? (
        <InlineEditableText
          as="h2"
          className="comparison-title"
          value={comparisonTitle}
          isEditable={isEditable}
          onChange={(val) => onFieldChange && onFieldChange('comparisonTitle', val)}
        />
      ) : (
        <h2 className="comparison-title">{renderHighlightedTitle(comparisonTitle)}</h2>
      )}
      <InlineEditableText
        as="p"
        className="comparison-subtitle"
        value={comparisonSubtitle}
        isEditable={isEditable}
        multiline
        onChange={(val) => onFieldChange && onFieldChange('comparisonSubtitle', val)}
      />
      
      <div className="comparison-table-container hover-3d-card">
        <div className="comparison-row comparison-header">
          <div className="comparison-cell col-feature">
            <InlineEditableText
              as="span"
              value={comparisonFeatureHeader}
              isEditable={isEditable}
              onChange={(val) => onFieldChange && onFieldChange('comparisonFeatureHeader', val)}
            />
          </div>
          <div className="comparison-cell col-other">
            <InlineEditableText
              as="span"
              value={comparisonOtherHeader}
              isEditable={isEditable}
              onChange={(val) => onFieldChange && onFieldChange('comparisonOtherHeader', val)}
            />
          </div>
          <div className="comparison-cell col-ruh">
            <InlineEditableText
              as="span"
              value={comparisonRuhHeader}
              isEditable={isEditable}
              onChange={(val) => onFieldChange && onFieldChange('comparisonRuhHeader', val)}
            />
          </div>
        </div>
        
        {features.map((item, index) => (
          <div className="comparison-row" key={index}>
            <div className="comparison-cell col-feature">
              <InlineEditableText
                as="span"
                value={item.name}
                isEditable={isEditable}
                onChange={(val) => onComparisonFeatureChange && onComparisonFeatureChange(index, 'name', val)}
              />
            </div>
            <div className="comparison-cell col-other">
              {item.other ? <LuCheck className="icon-check" style={{color: 'rgba(255,255,255,0.4)'}} /> : <LuX className="icon-cross" />}
            </div>
            <div className="comparison-cell col-ruh">
              {item.ruh ? <LuCheck className="icon-check" /> : <LuX className="icon-cross" />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ComparisonSection;
