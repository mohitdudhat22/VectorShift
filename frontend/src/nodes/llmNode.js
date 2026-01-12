// llmNode.js

import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const LLMNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      data={data}
      title="LLM"
      handles={[
        {
          type: 'target',
          position: Position.Left,
          name: 'system',
          id: `${id}-system`,
          style: { top: `${100/3}%` }
        },
        {
          type: 'target',
          position: Position.Left,
          name: 'prompt',
          id: `${id}-prompt`,
          style: { top: `${200/3}%` }
        },
        {
          type: 'source',
          position: Position.Right,
          name: 'response',
          id: `${id}-response`
        }
      ]}
    >
      <span>This is a LLM.</span>
    </BaseNode>
  );
}
