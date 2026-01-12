// mergeNode.js

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const MergeNode = ({ id, data }) => {
  const [mergeType, setMergeType] = useState(data?.mergeType || 'concat');
  const [separator, setSeparator] = useState(data?.separator || ', ');

  return (
    <BaseNode
      id={id}
      data={data}
      title="Merge"
      width={200}
      height={110}
      handles={[
        {
          type: 'target',
          position: Position.Left,
          name: 'input1',
          id: `${id}-input1`,
          style: { top: '30%' }
        },
        {
          type: 'target',
          position: Position.Left,
          name: 'input2',
          id: `${id}-input2`,
          style: { top: '70%' }
        },
        {
          type: 'source',
          position: Position.Right,
          name: 'merged',
          id: `${id}-merged`
        }
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label>
          Method:
          <select value={mergeType} onChange={(e) => setMergeType(e.target.value)}>
            <option value="concat">Concatenate</option>
            <option value="join">Join</option>
            <option value="sum">Sum</option>
            <option value="average">Average</option>
          </select>
        </label>
        {mergeType === 'join' && (
          <label>
            Separator:
            <input 
              type="text" 
              value={separator} 
              onChange={(e) => setSeparator(e.target.value)} 
            />
          </label>
        )}
      </div>
    </BaseNode>
  );
}
