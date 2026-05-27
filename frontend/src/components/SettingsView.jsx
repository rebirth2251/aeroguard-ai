import React, { useState } from 'react';
import { 
  Settings, Sliders, ToggleLeft, ToggleRight, ShieldAlert, Cpu, 
  Database, UserCheck, Key, Save, CheckCircle
} from 'lucide-react';

const SettingsView = ({ systemStatus, onToggleMode }) => {
  const [snifferSource, setSnifferSource] = useState('High-Fidelity Emulator');
  const [aiSensitivity, setAiSensitivity] = useState(75);
  const [firewallPolicy, setFirewallPolicy] = useState('Strict');
  const [apiKey, setApiKey] = useState('ag_live_sec_key_bf930491a9f0e1a12');
  const [webhookUrl, setWebhookUrl] = useState('http://127.0.0.1:8050/api/mitigate-webhook');
  const [saveStatus, setSaveStatus] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Mitigation rules
  const [mitigateDDoS, setMitigateDDoS] = useState(true);
  const [mitigateLateral, setMitigateLateral] = useState(true);
  const [mitigateExfil, setMitigateExfil] = useState(true);

  const handleSave = () => {
    setIsSaving(true);
    setSaveStatus('Saving settings to AeroGuard database...');
    setTimeout(() => {
      setIsSaving(false);
      setSaveStatus('✅ Settings successfully compiled. Local database synchronized.');
      setTimeout(() => setSaveStatus(''), 3000);
    }, 1200);
  };

  const isAutomatic = systemStatus?.mode === 'AUTOMATIC';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', overflowY: 'auto', paddingBottom: 24 }}>
      
      {/* Breadcrumbs */}
      <div className="soc-breadcrumbs">
        <span>🏠</span>
        <span>&gt;</span>
        <span>SOC Operations</span>
        <span>&gt;</span>
        <span className="active">Settings & Profile Configuration</span>
      </div>

      <div className="stage-focus-title">
        <Settings size={20} color="var(--cyber-accent)" /> 
        SOC // Profile Configurations & Credentials Console
      </div>
      
      <div className="stage-focus-banner">
        Adjust active sniffer capture profiles, configure machine learning detection sensitivity index, establish autonomous firewall policies, and secure API keys.
      </div>

      {/* Main Settings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        
        {/* Left Column: System and AI Settings */}
        <div className="siem-panel hud-panel" style={{ gap: 12 }}>
          <div className="panel-header">
            <h4 className="panel-title">
              <Sliders size={14} color="var(--cyber-accent)" /> System & AI Engine Tuning
            </h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.75rem' }}>
            {/* Toggle Defense Mode */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.1)', padding: '10px 12px', borderRadius: 4, border: '1px solid var(--border-color)' }}>
              <div>
                <strong style={{ display: 'block', marginBottom: 2 }}>Autonomous Defense Mode</strong>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Automatically isolate compromised nodes without analyst intervention</span>
              </div>
              <button 
                onClick={onToggleMode}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: isAutomatic ? 'var(--cyber-safe)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {isAutomatic ? <ToggleRight size={38} /> : <ToggleLeft size={38} />}
              </button>
            </div>

            {/* Sniffer Source */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontWeight: 700, color: 'var(--text-muted)' }}>SIEM SNIFFER TELEMETRY SOURCE</label>
              <select 
                value={snifferSource} 
                onChange={(e) => setSnifferSource(e.target.value)}
                className="triage-select-filter" 
                style={{ width: '100%', height: '34px' }}
              >
                <option value="High-Fidelity Emulator">High-Fidelity Emulator (Default Scapy Stream)</option>
                <option value="Live Scapy Network Capture Interface">Live Scapy Capture (Promiscuous Mode)</option>
                <option value="Kafka Streaming Queue">Kafka NetFlow Topic Ingest</option>
              </select>
            </div>

            {/* AI Sensitivity */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label style={{ fontWeight: 700, color: 'var(--text-muted)' }}>AI/ML THREAT SENSITIVITY LEVEL</label>
                <strong style={{ color: 'var(--cyber-accent)' }}>{aiSensitivity}%</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input 
                  type="range" 
                  min="10" 
                  max="95" 
                  value={aiSensitivity} 
                  onChange={(e) => setAiSensitivity(Number(e.target.value))}
                  style={{ flex: 1, accentColor: 'var(--cyber-accent)', height: '6px', borderRadius: '3px', cursor: 'pointer' }}
                />
              </div>
              <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Lower sensitivity reduces false positives; higher sensitivity quarantines anomalies faster.</span>
            </div>

            {/* Firewall Policy */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontWeight: 700, color: 'var(--text-muted)' }}>AUTONOMOUS FIREWALL POLICY</label>
              <select 
                value={firewallPolicy} 
                onChange={(e) => setFirewallPolicy(e.target.value)}
                className="triage-select-filter" 
                style={{ width: '100%', height: '34px' }}
              >
                <option value="Strict">Strict (Block Inbound/Outbound on Quarantine)</option>
                <option value="Inbound">Inbound Block Only (Maintain Node Diagnostic Port)</option>
                <option value="Audit">Audit Only (Log Mitigations without physical firewall blocks)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Credentials & Analyst Settings */}
        <div className="siem-panel hud-panel" style={{ gap: 12 }}>
          <div className="panel-header">
            <h4 className="panel-title">
              <Key size={14} color="var(--cyber-accent)" /> Webhooks & API Keys
            </h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.75rem' }}>
            {/* API Key */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontWeight: 700, color: 'var(--text-muted)' }}>FASTAPI SYSTEM KEY</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  style={{
                    width: '100%',
                    height: '34px',
                    background: 'var(--bg-app)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 4,
                    padding: '0 10px',
                    color: 'var(--text-main)',
                    fontFamily: 'var(--font-mono)'
                  }}
                />
              </div>
            </div>

            {/* Webhook Endpoint */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontWeight: 700, color: 'var(--text-muted)' }}>MITIGATION WEBHOOK URL</label>
              <input 
                type="text"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                style={{
                  width: '100%',
                  height: '34px',
                  background: 'var(--bg-app)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 4,
                  padding: '0 10px',
                  color: 'var(--text-main)',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>

            {/* Analyst Roster */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontWeight: 700, color: 'var(--text-muted)' }}>SOC TEAM ROSTER & PRIVILEGES</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, background: 'rgba(0,0,0,0.1)', padding: 10, borderRadius: 4, border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600 }}>Maheswar (Lead Security Engineer)</span>
                  <span style={{ fontSize: '0.6rem', background: 'var(--cyber-accent)', color: '#fff', padding: '1px 5px', borderRadius: 3, fontWeight: 800 }}>ADMIN</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 6 }}>
                  <span style={{ fontWeight: 600 }}>AeroGuard Bot (Autonomous Engine)</span>
                  <span style={{ fontSize: '0.6rem', background: 'var(--cyber-safe)', color: '#fff', padding: '1px 5px', borderRadius: 3, fontWeight: 800 }}>SYSTEM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Panel: Mitigation Policy Playbooks */}
      <div className="siem-panel hud-panel" style={{ gap: 12 }}>
        <div className="panel-header">
          <h4 className="panel-title">
            <Database size={14} color="var(--cyber-accent)" /> Mitigation Playbook Rules Enforcement
          </h4>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, fontSize: '0.75rem' }}>
          {/* Rule 1: DDoS */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.1)', padding: 10, borderRadius: 4, border: '1px solid var(--border-color)' }}>
            <div>
              <strong style={{ display: 'block' }}>DDoS Flood Defense</strong>
              <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Auto-isolate packet inundations</span>
            </div>
            <button onClick={() => setMitigateDDoS(!mitigateDDoS)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: mitigateDDoS ? 'var(--cyber-safe)' : 'var(--text-muted)' }}>
              {mitigateDDoS ? <ToggleRight size={30} /> : <ToggleLeft size={30} />}
            </button>
          </div>

          {/* Rule 2: Lateral SSH */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.1)', padding: 10, borderRadius: 4, border: '1px solid var(--border-color)' }}>
            <div>
              <strong style={{ display: 'block' }}>SSH Lateral Movement</strong>
              <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Isolate unauthorized brute force</span>
            </div>
            <button onClick={() => setMitigateLateral(!mitigateLateral)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: mitigateLateral ? 'var(--cyber-safe)' : 'var(--text-muted)' }}>
              {mitigateLateral ? <ToggleRight size={30} /> : <ToggleLeft size={30} />}
            </button>
          </div>

          {/* Rule 3: Exfil */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.1)', padding: 10, borderRadius: 4, border: '1px solid var(--border-color)' }}>
            <div>
              <strong style={{ display: 'block' }}>Data Exfiltration Policy</strong>
              <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Sever connections upon heavy leaks</span>
            </div>
            <button onClick={() => setMitigateExfil(!mitigateExfil)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: mitigateExfil ? 'var(--cyber-safe)' : 'var(--text-muted)' }}>
              {mitigateExfil ? <ToggleRight size={30} /> : <ToggleLeft size={30} />}
            </button>
          </div>
        </div>

        {/* Action and Save Area */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, borderTop: '1px solid var(--border-color)', paddingTop: 12 }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--cyber-accent)', fontFamily: 'var(--font-mono)' }}>
            {saveStatus}
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            style={{
              height: '34px',
              padding: '0 20px',
              background: 'var(--cyber-accent)',
              border: 'none',
              borderRadius: 4,
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.75rem',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'background 0.2s'
            }}
          >
            <Save size={14} />
            {isSaving ? 'Synchronizing...' : 'Save Profile Configurations'}
          </button>
        </div>
      </div>

    </div>
  );
};

export default SettingsView;
