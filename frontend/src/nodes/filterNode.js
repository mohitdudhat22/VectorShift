// filterNode.js

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const FilterNode = ({ id, data }) => {
  const [filterType, setFilterType] = useState(data?.filterType || 'text');
  const [pattern, setPattern] = useState(data?.pattern || '');

  return (
    <BaseNode
      id={id}
      data={data}
      title="Filter"
      width={200}
      height={175}
      handles={[
        {
          type: 'target',
          position: Position.Left,
          name: 'data',
          id: `${id}-data`
        },
        {
          type: 'source',
          position: Position.Right,
          name: 'filtered',
          id: `${id}-filtered`
        }
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label>
          Type:
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="text">Text Match</option>
            <option value="regex">Regex</option>
            <option value="length">Length</option>
            <option value="numeric">Numeric</option>
          </select>
        </label>
        <label>
          Pattern:
          <input 
            type="text" 
            value={pattern} 
            onChange={(e) => setPattern(e.target.value)} 
            placeholder="filter pattern"
          />
        </label>
      </div>
    </BaseNode>
  );
}
