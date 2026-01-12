// AutoResizeTextarea.js

import { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';

export const AutoResizeTextarea = forwardRef(({
  value,
  onChange,
  onKeyDown,
  placeholder,
  minHeight = 60,
  minWidth = 200,
  maxHeight = 400,
  maxWidth = 600,
  style = {},
  ...props
}, ref) => {
  const textareaRef = useRef(null);
  const measureRef = useRef(null);
  const resizeTimeoutRef = useRef(null);
  const lastHeightRef = useRef(minHeight);
  const lastWidthRef = useRef(minWidth);

  useImperativeHandle(ref, () => textareaRef.current, []);

  const calculateDimensions = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return { height: minHeight, width: minWidth };

    const computedStyle = window.getComputedStyle(textarea);
    
    let measureElement = measureRef.current;
    if (!measureElement) {
      measureElement = document.createElement('div');
      measureElement.style.position = 'absolute';
      measureElement.style.visibility = 'hidden';
      measureElement.style.whiteSpace = 'pre-wrap';
      measureElement.style.wordWrap = 'break-word';
      measureElement.style.top = '-9999px';
      measureElement.style.left = '-9999px';
      measureElement.style.pointerEvents = 'none';
      document.body.appendChild(measureElement);
      measureRef.current = measureElement;
    }

    measureElement.style.fontSize = computedStyle.fontSize;
    measureElement.style.fontFamily = computedStyle.fontFamily;
    measureElement.style.fontWeight = computedStyle.fontWeight;
    measureElement.style.fontStyle = computedStyle.fontStyle;
    measureElement.style.letterSpacing = computedStyle.letterSpacing;
    measureElement.style.lineHeight = computedStyle.lineHeight;
    measureElement.style.padding = computedStyle.padding;
    measureElement.style.border = computedStyle.border;
    measureElement.style.boxSizing = computedStyle.boxSizing;
    measureElement.style.whiteSpace = 'pre-wrap';
    measureElement.style.wordWrap = 'break-word';
    measureElement.style.maxWidth = `${maxWidth}px`;

    const lines = (value || '').split('\n');
    let maxLineWidth = 0;
    
    measureElement.style.whiteSpace = 'nowrap';
    measureElement.style.maxWidth = 'none';
    
    if (lines.length === 0 || (lines.length === 1 && lines[0] === '')) {
      measureElement.textContent = placeholder || ' ';
      maxLineWidth = measureElement.offsetWidth;
    } else {
      lines.forEach(line => {
        measureElement.textContent = line || ' ';
        const lineWidth = measureElement.offsetWidth;
        if (lineWidth > maxLineWidth) {
          maxLineWidth = lineWidth;
        }
      });
    }
    
    if (maxLineWidth < minWidth) {
      maxLineWidth = minWidth;
    }

    textarea.style.height = 'auto';
    const scrollHeight = textarea.scrollHeight;
    
    const paddingX = parseFloat(computedStyle.paddingLeft) + parseFloat(computedStyle.paddingRight);
    const borderX = parseFloat(computedStyle.borderLeftWidth) + parseFloat(computedStyle.borderRightWidth);
    const borderY = parseFloat(computedStyle.borderTopWidth) + parseFloat(computedStyle.borderBottomWidth);
    
    let newHeight = scrollHeight + borderY;
    let newWidth = maxLineWidth + paddingX + borderX;

    newHeight = Math.max(minHeight, Math.min(newHeight, maxHeight));
    newWidth = Math.max(minWidth, Math.min(newWidth, maxWidth));

    if (newHeight !== lastHeightRef.current || newWidth !== lastWidthRef.current) {
      lastHeightRef.current = newHeight;
      lastWidthRef.current = newWidth;

      textarea.style.height = `${newHeight}px`;
      textarea.style.width = `${newWidth}px`;

      textarea.style.overflowY = scrollHeight > maxHeight ? 'auto' : 'hidden';
      textarea.style.overflowX = (maxLineWidth + paddingX + borderX > maxWidth) ? 'auto' : 'hidden';
    }

    return { height: newHeight, width: newWidth };
  }, [minHeight, minWidth, maxHeight, maxWidth, value, placeholder]);

  const handleChange = useCallback((e) => {
    onChange(e);
    
    if (resizeTimeoutRef.current) {
      cancelAnimationFrame(resizeTimeoutRef.current);
    }
    
    resizeTimeoutRef.current = requestAnimationFrame(() => {
      calculateDimensions();
    });
  }, [onChange, calculateDimensions]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && e.shiftKey) {
      setTimeout(() => {
        calculateDimensions();
      }, 0);
    }
    
    if (onKeyDown) {
      onKeyDown(e);
    }
  }, [onKeyDown, calculateDimensions]);

  useEffect(() => {
    calculateDimensions();
  }, [value, calculateDimensions]);

  useEffect(() => {
    const handleResize = () => {
      calculateDimensions();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [calculateDimensions]);

  useEffect(() => {
    return () => {
      if (resizeTimeoutRef.current) {
        cancelAnimationFrame(resizeTimeoutRef.current);
      }
      if (measureRef.current?.parentNode) {
        measureRef.current.parentNode.removeChild(measureRef.current);
      }
    };
  }, []);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      style={{
        minHeight: `${minHeight}px`,
        minWidth: `${minWidth}px`,
        maxHeight: `${maxHeight}px`,
        maxWidth: `${maxWidth}px`,
        resize: 'none',
        overflow: 'hidden',
        boxSizing: 'border-box',
        ...style
      }}
      {...props}
    />
  );
});

AutoResizeTextarea.displayName = 'AutoResizeTextarea';
