// textNode.js

import { useState, useRef, useEffect, useCallback } from 'react';
import { Position, useReactFlow } from 'reactflow';
import { BaseNode } from './BaseNode';

const SIZE = {
  minWidth: 200,
  minHeight: 110,
  maxWidth: 600,
  maxHeight: 300,
  paddingX: 24,
  paddingY: 24,
  labelHeight: 30,
};

const EDITOR_PADDING = 8;
const EDITOR_BORDER = 1;

export const TextNode = ({ id, data }) => {
  const [currText, setCurrText] = useState(data?.text || '');
  const [dimensions, setDimensions] = useState({ width: 200, height: 135 });
  const [variables, setVariables] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionPosition, setSuggestionPosition] = useState({ top: 0, left: 0 });
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);

  const measureRef = useRef(null);
  const textareaRef = useRef(null);
  const suggestionsRef = useRef(null);
  const prevVariablesRef = useRef([]);
  const lastRenderedTextRef = useRef('');
  const { updateNodeDimensions, getNodes, getEdges, setEdges } = useReactFlow();

  const extractVariables = useCallback((text) => {
    const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
    const matches = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
      matches.push(match[1]);
    }

    return [...new Set(matches)];
  }, []);

  const getAvailableVariables = () => {
    const nodes = getNodes();
    const vars = [];
    nodes.forEach(node => {
      if (node.type === 'text' && node.id !== id) {
        const nodeVars = extractVariables(node.data?.text || '');
        vars.push(...nodeVars);
      }

      if (node.type === 'customInput') {
        const varName =
          node.data?.variableName ||
          node.data?.inputName ||
          node.data?.name || node.id.replace('customInput-', 'input_');

        vars.push(varName);
      }
    });

    return [...new Set(vars)];
  }


  const extractTextFromContentEditable = (root) => {
    if (!root) return '';

    let text = '';
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      null
    );

    let node;
    while ((node = walker.nextNode())) {
      if (
        node.nodeType === Node.TEXT_NODE &&
        node.parentElement?.classList.contains('variable-badge')
      ) {
        continue;
      }

      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent.replace(/\u200B/g, '');
      }

      if (
        node.nodeType === Node.ELEMENT_NODE &&
        node.classList.contains('variable-badge')
      ) {
        const varName = node.getAttribute('data-varname');
        if (varName) {
          text += `{{${varName}}}`;
        }
      }
    }

    return text;
  };
  const getCaretPosition = () => {
    if (!textareaRef.current) return 0;

    const selection = window.getSelection();
    if (selection.rangeCount === 0) return 0;

    const range = selection.getRangeAt(0);
    const preCaretRange = range.cloneRange();

    preCaretRange.selectNodeContents(textareaRef.current);
    preCaretRange.setEnd(range.endContainer, range.endOffset);

    const textBeforeCursor = extractTextFromContentEditable(
      preCaretRange.cloneContents()
    );

    return textBeforeCursor.length;
  };

  const handleContentChange = () => {
    if (!textareaRef.current) return;

    const newText = extractTextFromContentEditable(textareaRef.current);
    const cursorPos = getCaretPosition();
    const textBeforeCursor = newText.substring(0, cursorPos);

    const lastOpenBrackets = textBeforeCursor.lastIndexOf('{{');

    if (lastOpenBrackets !== -1) {
      const textAfterBrackets = textBeforeCursor.substring(lastOpenBrackets + 2).trim();

      if (!textAfterBrackets.includes('}')) {
        const available = getAvailableVariables();

        const filtered = available.filter(v =>
          v.toLowerCase().includes(textAfterBrackets.toLowerCase()) && textAfterBrackets !== ''
        );

        setFilteredSuggestions(filtered);
        setShowSuggestions(filtered.length > 0);

        if (textareaRef.current) {
          const rect = textareaRef.current.getBoundingClientRect();
          setSuggestionPosition({
            top: rect.height + 4,
            left: 0
          });
        }
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }

    setCurrText(newText);
  };


  const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  const renderContentWithBadges = useCallback(() => {
    if (!textareaRef.current) return;

    const selection = window.getSelection();
    let savedCursorPos = null;

    if (selection.rangeCount > 0 && textareaRef.current.contains(selection.anchorNode)) {
      const range = selection.getRangeAt(0);
      const preCaretRange = range.cloneRange();
      preCaretRange.selectNodeContents(textareaRef.current);
      preCaretRange.setEnd(range.endContainer, range.endOffset);

      let pos = 0;
      const walker = document.createTreeWalker(
        preCaretRange.cloneContents(),
        NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
        null
      );

      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeType === Node.TEXT_NODE) {
          pos += node.textContent.length;
        } else if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('variable-badge')) {
          const varName = node.getAttribute('data-varname');
          if (varName) {
            pos += varName.length + 4;
          }
        }
      }
      savedCursorPos = pos;
    }

    const parts = [];
    let lastIndex = 0;
    const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
    let match;

    while ((match = regex.exec(currText)) !== null) {
      if (match.index > lastIndex) {
        parts.push(escapeHtml(currText.substring(lastIndex, match.index)));
      }

      parts.push(
        `\u200B<span 
           class="variable-badge" 
           data-varname="${match[1]}" 
           contenteditable="false"
           style="display:inline-block; background:var(--primary-color); color:white; padding:2px 6px; border-radius:4px; font-size:11px; font-weight:500; margin:0 2px;"
         >${escapeHtml(match[1])}</span>\u200B`
      );

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < currText.length) {
      parts.push(escapeHtml(currText.substring(lastIndex)));
    }

    const newHtml = parts.length > 0 ? parts.join('') : '';

    if (textareaRef.current.innerHTML !== newHtml) {
      textareaRef.current.innerHTML = newHtml;

      if (savedCursorPos !== null && savedCursorPos >= 0) {
        try {
          const walker = document.createTreeWalker(
            textareaRef.current,
            NodeFilter.SHOW_TEXT,
            null
          );

          let node;
          let pos = 0;

          while ((node = walker.nextNode())) {
            const len = node.textContent.length;
            if (pos + len >= savedCursorPos) {
              const range = document.createRange();
              range.setStart(node, savedCursorPos - pos);
              range.collapse(true);
              selection.removeAllRanges();
              selection.addRange(range);
              return;
            }
            pos += len;
          }

          const newRange = document.createRange();
          newRange.selectNodeContents(textareaRef.current);
          newRange.collapse(false);
          selection.removeAllRanges();
          selection.addRange(newRange);
        } catch (e) {
          console.error('Cursor restoration error:', e);
        }
      }
    }
  }, [currText, showSuggestions]);


  const insertVariable = (varName) => {
    if (!textareaRef.current) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);

    const prefixRange = range.cloneRange();
    prefixRange.selectNodeContents(textareaRef.current);
    prefixRange.setEnd(range.endContainer, range.endOffset);

    const textBefore = extractTextFromContentEditable(prefixRange.cloneContents());
    const match = textBefore.match(/\{\{\s*([a-zA-Z0-9_$]*)$/);
    if (!match) return;

    const startIndex = textBefore.length - match[0].length;
    const fullText = extractTextFromContentEditable(textareaRef.current);

    const before = fullText.slice(0, startIndex);
    const after = fullText.slice(textBefore.length);

    const newText = `${before}{{${varName}}}${after}`;

    lastRenderedTextRef.current = '';
    setCurrText(newText);
    setShowSuggestions(false);

    requestAnimationFrame(() => {
      if (!textareaRef.current) return;
      textareaRef.current.focus();

      const sel = window.getSelection();
      sel.removeAllRanges();

      const range = document.createRange();

      const nodes = Array.from(textareaRef.current.childNodes);
      let pos = 0;
      let found = false;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        let len = 0;

        if (node.nodeType === Node.TEXT_NODE) {
          len = node.textContent.length;
          if (pos + len >= startIndex + varName.length + 4) {
            range.setStart(node, startIndex + varName.length + 4 - pos);
            found = true;
            break;
          }
        } else if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('variable-badge')) {
          len = varName.length + 4;
          if (pos + len >= startIndex + varName.length + 4) {
            if (node.nextSibling) {
              range.setStart(node.nextSibling, 0);
            } else {
              const zwsp = document.createTextNode('\u200B');
              textareaRef.current.appendChild(zwsp);
              range.setStart(zwsp, 1);
            }
            found = true;
            break;
          }
        }

        pos += len;
      }

      if (!found) {
        range.selectNodeContents(textareaRef.current);
        range.collapse(false);
      }

      sel.addRange(range);
    });
  };


  const measureAndUpdateDimensions = useCallback(() => {
    if (!measureRef.current || !textareaRef.current) return;

    const styles = window.getComputedStyle(textareaRef.current);
    const measureEl = measureRef.current;

    ['fontSize', 'fontFamily', 'fontWeight', 'lineHeight', 'letterSpacing', 'whiteSpace', 'wordWrap'].forEach((prop) => {
      measureEl.style[prop] = styles[prop];
    });

    measureEl.style.padding = `${EDITOR_PADDING}px`;
    measureEl.style.border = `${EDITOR_BORDER}px solid transparent`;
    measureEl.style.boxSizing = 'border-box';
    measureEl.style.width = 'auto';
    measureEl.style.maxWidth = `${SIZE.maxWidth - SIZE.paddingX}px`;
    measureEl.innerHTML = textareaRef.current.innerHTML || '\u200B';

    const contentWidth = measureEl.scrollWidth;
    const contentHeight = measureEl.scrollHeight;
    const totalEditorWidth = contentWidth + (EDITOR_BORDER * 2);
    const totalEditorHeight = contentHeight + (EDITOR_BORDER * 2);

    const nextWidth = Math.min(
      SIZE.maxWidth,
      Math.max(SIZE.minWidth, totalEditorWidth + SIZE.paddingX)
    );

    const nextHeight = Math.min(
      SIZE.maxHeight,
      Math.max(SIZE.minHeight, totalEditorHeight + SIZE.labelHeight + SIZE.paddingY)
    );

    setDimensions({ width: nextWidth, height: nextHeight });

    requestAnimationFrame(() => {
      updateNodeDimensions?.(id);
    });
  }, [currText, id, updateNodeDimensions]);


  useEffect(() => {
    const vars = extractVariables(currText);
    setVariables(vars);
    measureAndUpdateDimensions();
  
    if (data) {
      data.text = currText;
      data.variables = vars;
    }
  
    prevVariablesRef.current = vars;
  
    if (lastRenderedTextRef.current !== currText) {
      lastRenderedTextRef.current = currText;
      renderContentWithBadges();
    }
  }, [currText, extractVariables, measureAndUpdateDimensions, data, id, setEdges, getEdges, renderContentWithBadges]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    if (el.innerHTML.trim() === '') {
      el.innerHTML = '\u200B';
      const range = document.createRange();
      const sel = window.getSelection();
      range.setStart(el.firstChild, 1);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
    }

    el.focus();
  }, []);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    if (showSuggestions) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showSuggestions]);

  // Create handles for each variable
  const handles = [
    {
      type: 'source',
      position: Position.Right,
      name: 'output',
      id: `${id}-output`
    },
    // Add input handles for each variable
    ...variables.map((varName, idx) => ({
      type: 'target',
      position: Position.Left,
      name: varName,
      id: `${id}-${varName}`,
      style: {
        top: `${40 + (idx * 20)}px`,
        background: 'var(--primary-color)',
        width: '8px',
        height: '8px'
      }
    }))
  ];

  const editorHeight = dimensions.height - SIZE.labelHeight - SIZE.paddingY;
  const editorWidth = dimensions.width - SIZE.paddingX;
  return (
    <BaseNode
      id={id}
      data={data}
      title="Text"
      width={dimensions.width}
      height={dimensions.height}
      handles={handles}
    >
      {/* Hidden element for measuring text dimensions */}
      <div
        ref={measureRef}
        style={{
          position: 'absolute',
          visibility: 'hidden',
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word',
          top: '-9999px',
          left: '-9999px',
          pointerEvents: 'none'
        }}
      />

      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div
            ref={textareaRef}
            contentEditable
            onInput={handleContentChange}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' || e.key === 'Delete') {
                const selection = window.getSelection();
                if (selection.rangeCount > 0) {
                  const range = selection.getRangeAt(0);
                  const node = range.startContainer;

                  if (node.nodeType === Node.ELEMENT_NODE && node.classList?.contains('variable-badge')) {
                    e.preventDefault();
                    node.remove();
                    handleContentChange();
                    return;
                  }

                  const badge = range.startContainer.parentElement?.querySelector('.variable-badge');
                  if (badge && (badge.previousSibling === node || badge.nextSibling === node)) {
                    e.preventDefault();
                    badge.remove();
                    handleContentChange();
                    return;
                  }
                }
              }
            }}
            style={{
              width: `${editorWidth}px`,
              height: `${editorHeight}px`,
              padding: '8px',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '13px',
              fontFamily: 'inherit',
              lineHeight: '1.5',
              backgroundColor: 'var(--background)',
              color: 'var(--text-primary)',
              outline: 'none',
              transition: 'border-color 0.2s ease',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'var(--primary-color)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-color)';
            }}
            data-placeholder="Type text or {{variableName}}"
          />
          {!currText && (
            <div style={{
              position: 'absolute',
              top: '15%',
              left: '10%',
              width: '80%',
              color: 'var(--text-secondary)',
              pointerEvents: 'none',
              fontSize: '13px'
            }}>
              Type text or {`{{variableName}}`}
            </div>
          )}
        </label>

        {showSuggestions && filteredSuggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            style={{
              position: 'absolute',
              top: suggestionPosition.top,
              left: suggestionPosition.left,
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-lg)',
              maxHeight: '150px',
              overflowY: 'auto',
              zIndex: 1000,
              minWidth: '150px'
            }}
          >
            {filteredSuggestions.map((varName, idx) => (
              <div
                key={idx}
                onClick={() => insertVariable(varName)}
                style={{
                  padding: '8px 12px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--primary-light)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span style={{
                  fontFamily: 'monospace',
                  color: 'var(--primary-color)',
                  fontWeight: '500'
                }}>
                  {varName}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </BaseNode>
  );
}