import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, Zap, Trash2, ShieldX, Activity, Settings, Sliders } from 'lucide-react';

const ControlRoom = ({ 
  systemStatus, 
  nodesData, 
  onToggleMode, 
  onQuarantine, 
  onRestore, 
  onTriggerAttack, 
  onStopAttack, 
  onFlushLogs 
}) => {
  const { mode, active_attack } = systemStatus;
  
  // Dynamic filtering states matching Kibana screenshots
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [tagFilter, setTagFilter] = useState('ALL');

  // Format nodes list for manual actions
  const listNodes = nodesData?.nodes || [];

  // Actively filter the nodes list displayed in the Switchboard
  const filteredNodes = listNodes.filter(node => {
    const status = node.data?.status;
    const type = node.data?.type;

    // Filter status
    if (statusFilter !== 'ALL' && status !== statusFilter) return false;

    // Filter tag (class type)
    if (tagFilter !== 'ALL') {
      if (tagFilter === 'IOT' && type !== 'iot') return false;
      if (tagFilter === 'SERVER' && type !== 'server') return false;
      if (tagFilter === 'NETWORKING' && type !== 'networking') return false;
    }

    return true;
  });

  return (
    <div className="siem-panel hud-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
      
      {/* 1. Cyber Defense Controller & Autopilot */}
      <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 8 }}>
        <h3 className="panel-title" style={{ marginBottom: 6 }}>
          <ShieldAlert size={14} color="var(--cyber-accent)" /> SIEM - Control Room
        </h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', margin: '4px 0' }}>
          <span style={{ color: 'var(--text-muted)' }}>Operational Mode:</span>
          <span 
            className="c-bar-status-tag secure"
            style={{ 
              color: mode === 'AUTOMATIC' ? 'var(--cyber-safe)' : 'var(--cyber-warn)',
              background: mode === 'AUTOMATIC' ? 'rgba(0,163,110,0.08)' : 'rgba(217,119,6,0.08)',
              border: `1px solid ${mode === 'AUTOMATIC' ? 'rgba(0,163,110,0.2)' : 'rgba(217,119,6,0.2)'}`
            }}
          >
            {mode === 'AUTOMATIC' ? '🛡️ AUTOPILOT ENGAGED' : '⚠️ MANUAL OVERRIDE'}
          </span>
        </div>
        <button 
          onClick={onToggleMode}
          style={{
            width: '100%',
            height: '28px',
            background: 'var(--cyber-accent)',
            border: 'none',
            color: '#fff',
            borderRadius: 4,
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            marginTop: 4,
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {mode === 'AUTOMATIC' ? 'SWITCH TO MANUAL OVERRIDE' : 'ENGAGE DEFENSE AUTOPILOT'}
        </button>
      </div>

      {/* 2. Kibana screenshot SIEM Filters Dropdowns */}
      <div style={{ background: 'var(--bg-app)', border: '1px solid var(--border-color)', padding: 8, borderRadius: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.62rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>
          <Sliders size={10} /> SIEM - Control Status Tag Risk
        </div>
        <div className="siem-filter-controls-row" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div className="filter-select-wrapper">
            <span className="filter-select-lbl">Filter Status</span>
            <select 
              className="filter-select" 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ height: '26px', fontSize: '0.7rem' }}
            >
              <option value="ALL">All States</option>
              <option value="SAFE">SAFE Only</option>
              <option value="SUSPICIOUS">SUSPICIOUS Only</option>
              <option value="INFECTED">ALERT TARGETS</option>
              <option value="QUARANTINED">QUARANTINED</option>
            </select>
          </div>
          
          <div className="filter-select-wrapper">
            <span className="filter-select-lbl">Filter Tag Class</span>
            <select 
              className="filter-select" 
              value={tagFilter} 
              onChange={(e) => setTagFilter(e.target.value)}
              style={{ height: '26px', fontSize: '0.7rem' }}
            >
              <option value="ALL">All Segments</option>
              <option value="IOT">IoT Subnets</option>
              <option value="SERVER">Server Cores</option>
              <option value="NETWORKING">Networking Gears</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Attack Simulation Controller */}
      <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 8 }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
          <Zap size={10} /> SIEM - Threat Simulation Injector
        </span>
        <div className="simulator-btn-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          <button 
            className={`btn-sim ${active_attack === 'DDoS Flood' ? 'active' : ''}`}
            onClick={() => onTriggerAttack('DDOS')}
            disabled={active_attack !== null && active_attack !== 'DDoS Flood'}
            style={{ 
              opacity: active_attack !== null && active_attack !== 'DDoS Flood' ? 0.4 : 1,
              height: '42px',
              justifyContent: 'center',
              border: active_attack === 'DDoS Flood' ? '1px solid var(--cyber-danger)' : '1px solid var(--border-color)',
              background: active_attack === 'DDoS Flood' ? 'rgba(255,59,59,0.06)' : 'var(--bg-app)',
              color: active_attack === 'DDoS Flood' ? 'var(--cyber-danger)' : 'var(--text-main)',
              borderRadius: 4
            }}
          >
            <span style={{ fontSize: '0.8rem' }}>🔥</span>
            <span style={{ fontSize: '0.62rem' }}>DDoS Flood</span>
          </button>
          
          <button 
            className={`btn-sim ${active_attack === 'Data Exfiltration' ? 'active' : ''}`}
            onClick={() => onTriggerAttack('EXFILTRATION')}
            disabled={active_attack !== null && active_attack !== 'Data Exfiltration'}
            style={{ 
              opacity: active_attack !== null && active_attack !== 'Data Exfiltration' ? 0.4 : 1,
              height: '42px',
              justifyContent: 'center',
              border: active_attack === 'Data Exfiltration' ? '1px solid var(--cyber-danger)' : '1px solid var(--border-color)',
              background: active_attack === 'Data Exfiltration' ? 'rgba(255,59,59,0.06)' : 'var(--bg-app)',
              color: active_attack === 'Data Exfiltration' ? 'var(--cyber-danger)' : 'var(--text-main)',
              borderRadius: 4
            }}
          >
            <span style={{ fontSize: '0.8rem' }}>📦</span>
            <span style={{ fontSize: '0.62rem' }}>DB Exfil</span>
          </button>
          
          <button 
            className={`btn-sim ${active_attack === 'Lateral Movement' ? 'active' : ''}`}
            onClick={() => onTriggerAttack('LATERAL')}
            disabled={active_attack !== null && active_attack !== 'Lateral Movement'}
            style={{ 
              opacity: active_attack !== null && active_attack !== 'Lateral Movement' ? 0.4 : 1,
              height: '42px',
              justifyContent: 'center',
              border: active_attack === 'Lateral Movement' ? '1px solid var(--cyber-danger)' : '1px solid var(--border-color)',
              background: active_attack === 'Lateral Movement' ? 'rgba(255,59,59,0.06)' : 'var(--bg-app)',
              color: active_attack === 'Lateral Movement' ? 'var(--cyber-danger)' : 'var(--text-main)',
              borderRadius: 4
            }}
          >
            <span style={{ fontSize: '0.8rem' }}>🕷️</span>
            <span style={{ fontSize: '0.62rem' }}>Lateral SSH</span>
          </button>
        </div>

        {active_attack && (
          <button 
            onClick={onStopAttack}
            style={{
              width: '100%',
              height: '24px',
              background: 'rgba(255, 59, 59, 0.08)',
              border: '1px solid rgba(255, 59, 59, 0.2)',
              color: 'var(--cyber-danger)',
              borderRadius: 4,
              fontSize: '0.68rem',
              fontWeight: 700,
              cursor: 'pointer',
              marginTop: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4
            }}
          >
            <ShieldX size={12} /> HALT ACTIVE THREAT SIMULATION
          </button>
        )}
      </div>

      {/* 4. Device Segment Switchboard */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4, display: 'block' }}>
          Device Segment Isolators ({filteredNodes.length})
        </span>
        <div style={{ flex: 1, overflowY: 'auto', maxHeight: '160px', paddingRight: 4 }}>
          {filteredNodes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '16px 0', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              No devices match current SIEM filter.
            </div>
          ) : (
            filteredNodes.map((node) => {
              const status = node.data?.status;
              return (
                <div key={node.id} className="control-switch-row" style={{ padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-main)' }}>{node.data?.label}</span>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {node.data?.ip} | {node.data?.segment}
                    </span>
                  </div>
                  
                  {status === 'QUARANTINED' ? (
                    <button 
                      className="btn-restore" 
                      onClick={() => onRestore(node.id)}
                      style={{ fontSize: '0.62rem', padding: '3px 8px', borderRadius: 3 }}
                    >
                      🔓 Reconnect
                    </button>
                  ) : (
                    <button 
                      className="btn-quarantine" 
                      onClick={() => onQuarantine(node.id)}
                      disabled={status === 'INFECTED' && mode === 'AUTOMATIC'}
                      style={{ 
                        opacity: status === 'INFECTED' && mode === 'AUTOMATIC' ? 0.5 : 1,
                        fontSize: '0.62rem', 
                        padding: '3px 8px', 
                        borderRadius: 3 
                      }}
                    >
                      🔒 Isolate
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default ControlRoom;
