// BaseNode.js
// Shared base component for all node types - handles common styling and handle placement

import { Handle, Position } from 'reactflow';

export const BaseNode = ({ 
  id, 
  data,
  title,
  handles = [],
  children,
  width = 200,
  height = 80, 
  style = {},
  className = ''
}) => {
  const baseStyle = {
    width,
    // height: !children ? height : 'auto',
    height,
    border: `1px solid var(--border-color)`,
    borderRadius: 'var(--radius-md)',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--surface)',
    boxShadow: 'var(--shadow-md)',
    transition: 'all 0.2s ease',
    position: 'relative',
    ...style
  };

  // render left-side handles (inputs)
  const leftHandles = handles.filter(h => h.position === Position.Left);
  // render right-side handles (outputs)
  const rightHandles = handles.filter(h => h.position === Position.Right);

  return (
    <div 
      style={baseStyle} 
      className={className}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
        e.currentTarget.style.borderColor = 'var(--primary-light)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.borderColor = 'var(--border-color)';
      }}
    >
      {leftHandles.map((handle, idx) => (
        <Handle
          key={`left-${idx}`}
          type={handle.type || 'target'}
          position={Position.Left}
          id={handle.id || `${id}-${handle.name || idx}`}
          style={handle.style || {}}
        />
      ))}
      
      {title && (
        <div style={{ 
          marginBottom: '10px', 
          fontWeight: '600',
          fontSize: '14px',
          color: 'var(--text-primary)',
          letterSpacing: '0.01em'
        }}>
          <span>{title}</span>
        </div>
      )}
      
      <div style={{ flex: 1, fontSize: '13px', color: 'var(--text-secondary)' }}>
        {children}
      </div>
      
      {rightHandles.map((handle, idx) => (
        <Handle
          key={`right-${idx}`}
          type={handle.type || 'source'}
          position={Position.Right}
          id={handle.id || `${id}-${handle.name || idx}`}
          style={handle.style || {}}
        />
      ))}
    </div>
  );
};
