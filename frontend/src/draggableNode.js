// draggableNode.js
export const DraggableNode = ({ type, label }) => {
    const onDragStart = (event, nodeType) => {
      const appData = { nodeType }
      event.target.style.cursor = 'grabbing';
      event.target.style.opacity = '0.7';
      event.dataTransfer.setData('application/reactflow', JSON.stringify(appData));
      event.dataTransfer.effectAllowed = 'move';
    };

    const onDragEnd = (event) => {
      event.target.style.cursor = 'grab';
      event.target.style.opacity = '1';
    };
  
    return (
      <div
        className={type}
        onDragStart={(event) => onDragStart(event, type)}
        onDragEnd={onDragEnd}
        style={{ 
          cursor: 'grab', 
          minWidth: '90px', 
          height: '45px',
          display: 'flex', 
          alignItems: 'center', 
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--secondary-color)',
          justifyContent: 'center', 
          flexDirection: 'column',
          boxShadow: 'var(--shadow-md)',
          transition: 'all 0.2s ease',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          userSelect: 'none'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
          e.currentTarget.style.backgroundColor = 'var(--secondary-light)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-md)';
          e.currentTarget.style.backgroundColor = 'var(--secondary-color)';
        }}
        draggable
      >
          <span style={{ 
            color: '#fff', 
            fontSize: '13px',
            fontWeight: '500',
            letterSpacing: '0.01em'
          }}>{label}</span>
      </div>
    );
  };
  