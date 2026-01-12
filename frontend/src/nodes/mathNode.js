// mathNode.js

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const MathNode = ({ id, data }) => {
  const [operation, setOperation] = useState(data?.operation || 'add');
  const [value, setValue] = useState(data?.value || '0');

  return (
    <BaseNode
      id={id}
      data={data}
      title="Math"
      width={200}
      height={175}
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
          name: 'result',
          id: `${id}-result`
        }
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label>
          Operation:
          <select value={operation} onChange={(e) => setOperation(e.target.value)}>
            <option value="add">Add</option>
            <option value="subtract">Subtract</option>
            <option value="multiply">Multiply</option>
            <option value="divide">Divide</option>
            <option value="power">Power</option>
          </select>
        </label>
        <label>
          Value:
          <input 
            type="number" 
            value={value} 
            onChange={(e) => setValue(e.target.value)} 
          />
        </label>
      </div>
    </BaseNode>
  );
}
