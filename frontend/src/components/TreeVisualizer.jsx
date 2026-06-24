import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

function TreeNode({ nodeName, children, isRoot = false }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const childNames = Object.keys(children);
  const hasChildren = childNames.length > 0;

  return (
    <div className={`tree-node-wrapper ${isRoot ? 'tree-node-root' : ''}`}>
      <div className="tree-node">
        {hasChildren ? (
          <button 
            className="node-btn" 
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? "Collapse node" : "Expand node"}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span style={{ width: 16, display: 'inline-block' }} />
        )}
        <span className={`node-label ${isRoot ? 'is-root' : ''}`}>
          {nodeName}
        </span>
      </div>
      
      {hasChildren && isExpanded && (
        <div className="tree-children">
          {childNames.map((childName) => (
            <TreeNode 
              key={childName} 
              nodeName={childName} 
              children={children[childName]} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TreeVisualizer({ tree }) {
  if (!tree || typeof tree !== 'object') return null;
  const rootNames = Object.keys(tree);
  if (rootNames.length === 0) return null;

  return (
    <div className="tree-visualizer">
      {rootNames.map((rootName) => (
        <TreeNode 
          key={rootName} 
          nodeName={rootName} 
          children={tree[rootName]} 
          isRoot={true} 
        />
      ))}
    </div>
  );
}
