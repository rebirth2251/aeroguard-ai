import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';

// Custom icons based on device type
const getTypeIcon = (type) => {
  switch (type) {
    case 'iot':
      return '🛰️';
    case 'endpoint':
      return '💻';
    case 'networking':
      return '🛡️';
    case 'server':
      return '🖥️';
    default:
      return '🔌';
  }
};

const CustomNode = ({ data }) => {
  const { label, ip, type, segment, status } = data;

  return (
    <div className={`custom-node ${status}`}>
      {/* Target handle on Left */}
      <Handle 
        type="target" 
        position={Position.Left} 
        style={{ background: 'var(--cyber-accent)', width: 6, height: 6, border: 'none' }} 
      />
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: '1rem' }}>{getTypeIcon(type)}</span>
          <div 
            style={{ 
              fontSize: '0.75rem', 
              fontWeight: 700, 
              color: 'var(--text-main)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100px'
            }}
            title={label}
          >
            {label}
          </div>
        </div>
        
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-muted)' }}>
          {ip}
        </div>
        
        <div 
          style={{ 
            fontSize: '0.58rem', 
            color: 'var(--text-muted)', 
            fontWeight: 700, 
            display: 'flex', 
            justifyContent: 'space-between',
            borderTop: '1px solid var(--border-color)',
            marginTop: 4,
            paddingTop: 2
          }}
        >
          <span>{segment.split(' ')[0]}</span>
          <span 
            style={{ 
              fontWeight: 800,
              color: status === 'INFECTED' 
                ? 'var(--cyber-danger)' 
                : status === 'SUSPICIOUS' 
                  ? 'var(--cyber-warn)' 
                  : status === 'SAFE' 
                    ? 'var(--cyber-safe)' 
                    : 'var(--cyber-inactive)' 
            }}
          >
            {status}
          </span>
        </div>
      </div>
      
      {/* Source handle on Right */}
      <Handle 
        type="source" 
        position={Position.Right} 
        style={{ background: 'var(--cyber-accent)', width: 6, height: 6, border: 'none' }} 
      />
    </div>
  );
};

export default memo(CustomNode);
