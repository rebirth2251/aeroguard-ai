import React, { useState } from 'react';
import { FileText, Cpu, Download, Database, Shield, AlertTriangle, CheckCircle } from 'lucide-react';

const AnalyticsView = ({ defenseLogs, blockedIps, systemStatus, nodesData }) => {
  const [trainStatus, setTrainStatus] = useState('');
  const [isTraining, setIsTraining] = useState(false);

  // Fetch list of isolated devices from Digital Twin nodes
  const nodes = nodesData?.nodes || [];
  const quarantinedDevices = nodes.filter(n => n.data?.status === 'QUARANTINED');

  const handleTrainModel = async () => {
    setIsTraining(true);
    setTrainStatus('Extracting CSV packet datasets and initiating Scikit-Learn training loop...');
    try {
      const res = await fetch('http://127.0.0.1:8050/api/train-model', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setTrainStatus('✅ Success: Dynamic Scikit-Learn models re-synchronized. New XGBoost weights loaded.');
      } else {
        setTrainStatus(`❌ Error: ${data.error || 'Training session aborted'}`);
      }
    } catch (err) {
      setTrainStatus('❌ Connection failure: AeroGuard FastAPI training gateway is offline.');
    } finally {
      setIsTraining(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, height: '100%', width: '100%', overflowY: 'auto' }}>
      
      {/* Left Column: Playbook Audit Table */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        
        {/* KPI Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div className="siem-panel hud-panel" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
            <div className="c-bar-icon" style={{ background: 'rgba(0, 109, 228, 0.08)', color: 'var(--cyber-accent)' }}>
              <Shield size={20} />
            </div>
            <div>
              <div className="c-bar-title">QUARANTINES ACTIVE</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {quarantinedDevices.length} Hosts isolated
              </div>
            </div>
          </div>

          <div className="siem-panel hud-panel" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
            <div className="c-bar-icon" style={{ background: 'rgba(255, 59, 59, 0.08)', color: 'var(--cyber-danger)' }}>
              <AlertTriangle size={20} />
            </div>
            <div>
              <div className="c-bar-title">AUTONOMOUS ALERTS</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {defenseLogs.filter(l => l.action_type === 'QUARANTINE').length} mitigations
              </div>
            </div>
          </div>

          <div className="siem-panel hud-panel" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
            <div className="c-bar-icon" style={{ background: 'rgba(0, 163, 110, 0.08)', color: 'var(--cyber-safe)' }}>
              <CheckCircle size={20} />
            </div>
            <div>
              <div className="c-bar-title">PLAYBOOK COMPLIANCE</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--cyber-safe)' }}>
                100% SECURE
              </div>
            </div>
          </div>
        </div>

        {/* Playbook auditing table */}
        <div className="siem-panel hud-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="panel-header">
            <h3 className="panel-title">
              <FileText size={14} color="var(--cyber-accent)" /> SIEM - Autonomous Response Auditing Records
            </h3>
          </div>
          
          <div className="siem-table-container" style={{ flex: 1, overflowY: 'auto', maxHeight: '380px' }}>
            {defenseLogs.length === 0 ? (
              <div style={{ padding: '30px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                No active mitigation logs recorded.
              </div>
            ) : (
              <table className="siem-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Trigger System</th>
                    <th>Action Type</th>
                    <th>Mitigation Audit Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {defenseLogs.map((log, idx) => (
                    <tr key={idx}>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{log.timestamp}</td>
                      <td style={{ fontWeight: 600, color: 'var(--cyber-accent)' }}>{log.source}</td>
                      <td>
                        <span className={`risk-class-badge ${log.action_type === 'QUARANTINE' ? 'high' : 'low'}`}>
                          {log.action_type}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{log.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>

      {/* Right Column: Model Retraining & blocklist list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        
        {/* Retraining panel */}
        <div className="siem-panel hud-panel">
          <div className="panel-header">
            <h3 className="panel-title">
              <Cpu size={14} color="var(--cyber-accent)" /> Scikit-Learn AI Retraining
            </h3>
          </div>
          <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.35, marginBottom: 12 }}>
            AeroGuard collects live network features. Click to trigger Scikit-Learn offline retraining to sync models.
          </p>

          <button
            onClick={handleTrainModel}
            disabled={isTraining}
            style={{
              width: '100%',
              height: '32px',
              background: 'var(--cyber-accent)',
              border: 'none',
              color: '#fff',
              borderRadius: 4,
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: isTraining ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6
            }}
          >
            <Database size={14} />
            {isTraining ? 'Training XGBoost Model...' : 'Retrain Local Classifier'}
          </button>

          {trainStatus && (
            <div 
              style={{ 
                marginTop: 10, 
                fontSize: '0.65rem', 
                background: 'var(--bg-app)', 
                border: '1px solid var(--border-color)', 
                padding: '8px 10px', 
                borderRadius: 4, 
                color: 'var(--text-main)',
                fontFamily: 'var(--font-mono)',
                lineHeight: 1.3
              }}
            >
              {trainStatus}
            </div>
          )}
        </div>

        {/* Blocked IP subnet list */}
        <div className="siem-panel hud-panel" style={{ flex: 1 }}>
          <div className="panel-header">
            <h3 className="panel-title" style={{ color: 'var(--cyber-danger)' }}>
              🔒 SIEM - Firewall Blocklist
            </h3>
          </div>
          <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.3 }}>
            Subnet IPs blocked by the automated response engine.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', maxHeight: '200px' }}>
            {blockedIps.length === 0 ? (
              <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.65rem' }}>
                No active blocklist entries.
              </div>
            ) : (
              blockedIps.map((ip, idx) => (
                <div 
                  key={idx} 
                  style={{
                    background: 'rgba(255, 59, 59, 0.04)',
                    border: '1px solid rgba(255, 59, 59, 0.15)',
                    padding: 8,
                    borderRadius: 4,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem'
                  }}
                >
                  <span style={{ color: 'var(--cyber-danger)', fontWeight: 700 }}>{ip}</span>
                  <span style={{ color: 'var(--text-muted)' }}>Auto Blocked</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default AnalyticsView;
