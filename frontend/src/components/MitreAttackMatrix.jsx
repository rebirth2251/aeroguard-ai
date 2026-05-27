import React from 'react';

const MitreAttackMatrix = ({ systemStatus }) => {
  const activeAttack = systemStatus?.active_attack;

  // MITRE Columns mapping
  const tactics = [
    {
      name: 'Initial Access',
      techniques: [
        { code: 'T1190', name: 'Exploit Public App', active: false },
        { code: 'T1133', name: 'Remote Services', active: activeAttack === 'Lateral Movement' }
      ]
    },
    {
      name: 'Execution',
      techniques: [
        { code: 'T1059', name: 'Command Shell', active: activeAttack === 'Lateral Movement' },
        { code: 'T1204', name: 'User Execution', active: false }
      ]
    },
    {
      name: 'Credential Access',
      techniques: [
        { code: 'T1110', name: 'Brute Force SSH', active: activeAttack === 'Lateral Movement' },
        { code: 'T1555', name: 'Password Stores', active: false }
      ]
    },
    {
      name: 'Lateral Movement',
      techniques: [
        { code: 'T1021', name: 'SSH Lateral', active: activeAttack === 'Lateral Movement' },
        { code: 'T1570', name: 'Tool Transfer', active: false }
      ]
    },
    {
      name: 'Exfiltration',
      techniques: [
        { code: 'T1048', name: 'Exfil Alt Protocol', active: activeAttack === 'Data Exfiltration' },
        { code: 'T1567', name: 'Exfil Cloud Storage', active: false }
      ]
    },
    {
      name: 'Impact',
      techniques: [
        { code: 'T1498', name: 'DDoS Flood Network', active: activeAttack === 'DDoS Flood' },
        { code: 'T1485', name: 'Data Destruction', active: activeAttack === 'Data Exfiltration' }
      ]
    }
  ];

  return (
    <div className="siem-panel" style={{ flex: 1, padding: 12 }}>
      <div className="panel-header" style={{ marginBottom: 8, paddingBottom: 6 }}>
        <h4 className="panel-title" style={{ fontSize: '0.72rem' }}>
          🛡️ MITRE ATT&CK Matrix Mapping
        </h4>
      </div>
      
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(6, 1fr)', 
          gap: 6,
          overflowX: 'auto',
          paddingBottom: 4
        }}
      >
        {tactics.map((tactic, idx) => (
          <div 
            key={idx} 
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: 4, 
              minWidth: '70px',
              borderRight: idx < 5 ? '1px solid var(--border-color)' : 'none',
              paddingRight: idx < 5 ? 4 : 0
            }}
          >
            {/* Tactic Title */}
            <div 
              style={{ 
                fontSize: '0.55rem', 
                fontWeight: 800, 
                textTransform: 'uppercase', 
                color: 'var(--text-muted)',
                textAlign: 'center',
                background: 'var(--table-header-bg)',
                padding: '2px',
                borderRadius: 2,
                border: '1px solid var(--border-color)',
                marginBottom: 2,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
              title={tactic.name}
            >
              {tactic.name}
            </div>

            {/* Techniques */}
            {tactic.techniques.map((tech, tIdx) => {
              const borderGlow = tech.active 
                ? '1px solid var(--cyber-danger)' 
                : '1px solid var(--border-color)';
              
              const textGlowColor = tech.active 
                ? 'var(--cyber-danger)' 
                : 'var(--text-muted)';
                
              const backgroundGlow = tech.active 
                ? 'rgba(255, 59, 59, 0.08)' 
                : 'var(--bg-app)';
                
              return (
                <div 
                  key={tIdx} 
                  style={{
                    background: backgroundGlow,
                    border: borderGlow,
                    borderRadius: 3,
                    padding: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '44px',
                    textAlign: 'center',
                    cursor: 'help',
                    boxShadow: tech.active ? '0 0 8px rgba(255, 59, 59, 0.15)' : 'none',
                    animation: tech.active ? 'text-blink 1.5s infinite' : 'none'
                  }}
                  title={`[${tech.code}] ${tech.name} - Status: ${tech.active ? 'ACTIVE' : 'Baseline'}`}
                >
                  <span style={{ fontSize: '0.5rem', fontWeight: 900, color: textGlowColor }}>
                    {tech.code}
                  </span>
                  <span 
                    style={{ 
                      fontSize: '0.52rem', 
                      fontWeight: tech.active ? 800 : 500, 
                      color: tech.active ? 'var(--cyber-danger)' : 'var(--text-main)', 
                      lineHeight: 1.1,
                      marginTop: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {tech.name}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MitreAttackMatrix;
