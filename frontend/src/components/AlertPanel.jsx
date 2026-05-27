import React from 'react';
import { AlertOctagon, Terminal, Flame } from 'lucide-react';

const AlertPanel = ({ defenseLogs, propagationRisks }) => {
  return (
    <div className="column-left">
      
      {/* 1. Live Threat Alert Streams */}
      <div className="siem-panel hud-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 className="panel-title" style={{ color: propagationRisks.length > 0 ? '#e11d48' : 'var(--text-primary)' }}>
          <AlertOctagon size={16} color={propagationRisks.length > 0 ? '#e11d48' : 'var(--cyber-accent)'} /> Real-Time SOC Alerts
        </h3>
        
        <div className="alert-list" style={{ flex: 1, overflowY: 'auto' }}>
          {propagationRisks.length === 0 ? (
            <div style={{ padding: '24px 10px', textAlign: 'center', color: '#64748b', fontSize: '0.75rem' }}>
              📡 Deep Packet Inspection active. System status normal.
            </div>
          ) : (
            propagationRisks.map((risk, index) => (
              <div key={index} className="alert-item RED" style={{ animation: 'pulse-warn 2s infinite' }}>
                <div className="alert-header-row">
                  <span style={{ color: 'var(--cyber-danger)', fontWeight: 800 }}>⚠️ LATERAL RISK THREAT</span>
                  <span style={{ color: 'var(--text-primary)' }}>{risk.spread_risk}% RISK</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-primary)', marginTop: 2 }}>
                  Potential compromise path identified:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '6px 8px', background: 'rgba(15, 23, 42, 0.04)', border: '1px solid rgba(15, 23, 42, 0.04)', borderRadius: 4, marginTop: 4 }}>
                  <span style={{ color: 'var(--text-primary)' }}>From: <strong style={{ color: 'var(--cyber-accent)' }}>{risk.from_node}</strong> ({risk.from_ip})</span>
                  <span style={{ color: 'var(--text-primary)' }}>Target: <strong style={{ color: 'var(--cyber-danger)' }}>{risk.to_node}</strong> ({risk.to_ip})</span>
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  VLAN Segment: {risk.target_segment}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 2. Audit response logging */}
      <div className="siem-panel hud-panel" style={{ height: 350, display: 'flex', flexDirection: 'column' }}>
        <h3 className="panel-title">
          <Terminal size={16} color="var(--cyber-accent)" /> Active Defense Audit Log
        </h3>
        
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {defenseLogs.length === 0 ? (
            <div style={{ padding: '20px 0', textAlign: 'center', color: '#64748b', fontSize: '0.75rem' }}>
              No mitigation events logged yet.
            </div>
          ) : (
            defenseLogs.map((log, index) => {
              // Color map for action type
              const getLogColor = (type) => {
                switch (type) {
                  case 'QUARANTINE': return 'var(--cyber-danger)';
                  case 'FIREWALL_BLOCK': return 'var(--cyber-warn)';
                  case 'RESTORE': return 'var(--cyber-safe)';
                  default: return '#64748b';
                }
              };
              
              return (
                <div 
                  key={index} 
                  style={{
                    fontFamily: 'Share Tech Mono, monospace',
                    fontSize: '0.65rem',
                    background: 'rgba(15, 23, 42, 0.02)',
                    border: '1px solid rgba(15, 23, 42, 0.04)',
                    padding: 6,
                    borderRadius: 4,
                    lineHeight: 1.2
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: 2 }}>
                    <span>[{log.timestamp}]</span>
                    <span style={{ color: getLogColor(log.action_type), fontWeight: 700 }}>
                      {log.action_type}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-primary)' }}>
                    <span style={{ color: 'var(--cyber-accent)', fontWeight: 600 }}>[{log.source}]</span> {log.description}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertPanel;
