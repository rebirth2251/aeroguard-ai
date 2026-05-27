import React from 'react';
import { Cpu, Activity } from 'lucide-react';

const AIExplanation = ({ aiEvaluation }) => {
  const { 
    threat_score, 
    threat_type, 
    mitre_code, 
    mitre_technique, 
    anomaly_score, 
    classification_score, 
    explanation 
  } = aiEvaluation;

  // Decide colors based on threat level
  const getThreatColor = (score) => {
    if (score > 75) return 'var(--cyber-danger)';
    if (score > 40) return 'var(--cyber-warn)';
    return 'var(--cyber-safe)';
  };

  const threatColor = getThreatColor(threat_score);

  return (
    <div className="siem-panel hud-panel" style={{ boxShadow: '0 8px 30px rgba(15, 23, 42, 0.15)' }}>
      <h3 className="panel-title" style={{ color: 'var(--text-primary)' }}>
        <Cpu size={16} color="var(--cyber-accent)" /> AI Threat Explanation Panel
      </h3>
      
      {/* Radial score gauge & quick metrics */}
      <div className="ai-score-container">
        <div 
          className="ai-gauge-radial" 
          style={{ 
            borderColor: threatColor,
            boxShadow: `inset 0 0 16px ${threatColor}, 0 4px 12px rgba(15,23,42,0.06)`
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span className="ai-gauge-value" style={{ color: threatColor }}>
              {Math.round(threat_score)}
            </span>
            <span style={{ fontSize: '0.45rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Threat Score
            </span>
          </div>
        </div>
        
        <div className="ai-score-details">
          <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {threat_type}
          </div>
          
          <div style={{ display: 'flex', gap: 10, marginTop: 6, fontSize: '0.65rem', fontFamily: 'Share Tech Mono, monospace' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)' }}>LSTM Anomaly:</span>{' '}
              <span style={{ color: 'var(--cyber-accent)', fontWeight: 700 }}>{anomaly_score}%</span>
            </div>
            <div>
              <span style={{ color: 'var(--text-secondary)' }}>XGB Classifier:</span>{' '}
              <span style={{ color: 'var(--cyber-accent)', fontWeight: 700 }}>{classification_score}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* MITRE ATT&CK Mapping Segment */}
      <div 
        style={{
          background: 'rgba(15, 23, 42, 0.02)',
          border: '1px solid rgba(15, 23, 42, 0.04)',
          borderRadius: 6,
          padding: '8px 12px',
          marginBottom: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.55rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>MITRE ATT&CK Technique</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {mitre_technique !== 'None' ? mitre_technique : 'Baseline Operational Mode'}
          </span>
        </div>
        <span className={`mitre-badge ${mitre_code !== 'N/A' ? 'active' : ''}`}>
          {mitre_code}
        </span>
      </div>

      {/* Feature Breakdown explanation */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.65rem', color: 'var(--text-secondary)', marginBottom: 4, textTransform: 'uppercase' }}>
          <Activity size={10} color="var(--cyber-accent)" /> Feature Outlier Reasoning
        </div>
        
        <div 
          className="ai-explanation-text" 
          style={{ 
            background: 'var(--bg-app)', 
            border: '1px solid var(--border-color)', 
            borderRadius: 6,
            padding: '10px 14px',
            color: 'var(--text-main)',
            fontSize: '0.72rem',
            lineHeight: 1.4,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: threatColor, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: 0.5 }}>
            <span style={{ width: 6, height: 6, background: threatColor, borderRadius: '50%', display: 'inline-block', animation: 'custom-pulse 1.2s infinite' }}></span>
            AI Autonomous System Advice
          </div>
          <p style={{ margin: 0, opacity: 0.95 }}>
            {explanation}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4, borderTop: '1px solid var(--border-color)', paddingTop: 6, fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 600, color: 'var(--cyber-accent)' }}>Mitigation Triage:</span>
            <span>Isolate compromised endpoints, enforce network security perimeter, verify packet flow vectors, and sync XGB/LSTM models.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIExplanation;
