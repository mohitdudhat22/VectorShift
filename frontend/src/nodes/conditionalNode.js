// conditionalNode.js

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const ConditionalNode = ({ id, data }) => {
  const [condition, setCondition] = useState(data?.condition || '');
  const [operator, setOperator] = useState(data?.operator || 'equals');

  return (
    <BaseNode
      id={id}
      data={data}
      title="Conditional"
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
          name: 'true',
          id: `${id}-true`,
          style: { top: '30%' }
        },
        {
          type: 'source',
          position: Position.Right,
          name: 'false',
          id: `${id}-false`,
          style: { top: '70%' }
        }
      ]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label>
          Operator:
          <select value={operator} onChange={(e) => setOperator(e.target.value)}>
            <option value="equals">Equals</option>
            <option value="greater">Greater Than</option>
            <option value="less">Less Than</option>
            <option value="contains">Contains</option>
          </select>
        </label>
        <label>
          Value:
          <input 
            type="text" 
            value={condition} 
            onChange={(e) => setCondition(e.target.value)} 
            placeholder="compare value"
          />
        </label>
      </div>
    </BaseNode>
  );
}
