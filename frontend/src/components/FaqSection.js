import React, { useState } from 'react';
import './FaqSection.css';
import { LuPlus } from 'react-icons/lu';
import { DEFAULT_MASTER_PAGE } from '../utils/masterPageDefaults';
import InlineEditableText from './InlineEditableText';

const FaqSection = ({ content, isEditable = false, onFieldChange, onFaqChange }) => {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqTitle = content?.faqTitle ?? DEFAULT_MASTER_PAGE.faqTitle;
  const faqs =
    Array.isArray(content?.faqs) && content.faqs.length > 0
      ? content.faqs
      : DEFAULT_MASTER_PAGE.faqs;

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="faq-wrapper fade-in scroll-reveal">
      <InlineEditableText
        as="h2"
        className="faq-title"
        value={faqTitle}
        isEditable={isEditable}
        onChange={(val) => onFieldChange && onFieldChange('faqTitle', val)}
      />
      
      <div className="faq-container">
        {faqs.map((faq, index) => {
          const isOpen = isEditable || activeIndex === index;
          return (
            <div 
              key={index} 
              className={`faq-item ${isOpen ? 'active' : ''}`}
              onClick={() => !isEditable && toggleAccordion(index)}
            >
              <div className="faq-question">
                <InlineEditableText
                  as="span"
                  value={faq.question}
                  isEditable={isEditable}
                  onChange={(val) => onFaqChange && onFaqChange(index, 'question', val)}
                />
                <span className="faq-icon"><LuPlus /></span>
              </div>
              <div className="faq-answer">
                <InlineEditableText
                  as="p"
                  value={faq.answer}
                  isEditable={isEditable}
                  multiline
                  onChange={(val) => onFaqChange && onFaqChange(index, 'answer', val)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FaqSection;
