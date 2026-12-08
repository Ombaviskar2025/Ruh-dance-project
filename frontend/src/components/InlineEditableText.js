import React, { useRef, useEffect } from 'react';

const InlineEditableText = ({
  as: Tag = 'span',
  value = '',
  isEditable = false,
  onChange,
  className = '',
  style = {},
  multiline = false,
  placeholder = 'Click to edit...',
  ...rest
}) => {
  const elRef = useRef(null);

  useEffect(() => {
    if (elRef.current && document.activeElement !== elRef.current) {
      if (elRef.current.innerText !== (value || '')) {
        elRef.current.innerText = value || '';
      }
    }
  }, [value, isEditable]);

  if (!isEditable) {
    return (
      <Tag className={className} style={style} {...rest}>
        {value}
      </Tag>
    );
  }

  const handleBlur = (e) => {
    const nextVal = e.currentTarget.innerText;
    if (onChange && nextVal !== value) {
      onChange(nextVal);
    }
  };

  const handleKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  return (
    <Tag
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      onClick={(e) => e.stopPropagation()}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      data-editable-placeholder={placeholder}
      title="Click to edit text directly"
      className={`${className} master-inline-editable`.trim()}
      style={{
        outline: '1.5px dashed rgba(228, 145, 201, 0.55)',
        outlineOffset: '4px',
        borderRadius: '6px',
        cursor: 'text',
        transition: 'outline-color 0.2s ease, background-color 0.2s ease',
        ...style
      }}
      {...rest}
    >
      {value}
    </Tag>
  );
};

export default InlineEditableText;
