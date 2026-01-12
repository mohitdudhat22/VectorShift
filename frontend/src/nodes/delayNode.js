// delayNode.js

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const DelayNode = ({ id, data }) => {
  const [delayMs, setDelayMs] = useState(data?.delayMs || '1000');
  const [enabled, setEnabled] = useState(data?.enabled !== false);

  return (
    <BaseNode
      id={id}
      data={data}
      width={200}
      height={110}
      title="Delay"
      handles={[
        {
          type: 'target',
          position: Position.Left,
          name: 'input',
          id: `${id}-input`
        },
        {
          type: 'source',
          position: Position.Right,
          name: 'output',
          id: `${id}-output`
        }
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label>
          Delay (ms):
          <input 
            type="number" 
            value={delayMs} 
            onChange={(e) => setDelayMs(e.target.value)} 
            min="0"
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <input 
            type="checkbox" 
            checked={enabled} 
            onChange={(e) => setEnabled(e.target.checked)} 
          />
          Enabled
        </label>
      </div>
    </BaseNode>
  );
}
