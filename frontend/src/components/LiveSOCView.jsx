import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ShieldAlert, Network, RefreshCw, Layers, Database, Search } from 'lucide-react';
import { SiemSeverityBar } from './SiemWidgets';

// Ingress stream simulation
const MOCK_EVENTS = [
  { source: 'zeek', message: 'Connection synced: 192.168.1.144:49502 -> 192.168.1.5:80 (HTTP) | Duration: 0.04s | 1.8KB' },
  { source: 'syslog', message: 'router-core-01: BGP connection established with peer gateway 10.0.0.12' },
  { source: 'suricata', message: 'Signature Alert: ET SCAN potential SSH brute-force (192.168.1.200 -> 192.168.1.10)' },
  { source: 'intel', message: 'IOC Lookup: IP 185.220.101.44 matched Tor Exit Node DB. Severity: HIGH' },
  { source: 'netflow', message: 'NetFlow sync: Syncing flow table for interface eth0 | Active flows: 412 | Outage: 0%' },
  { source: 'syslog', message: 'cctv-switch-east: MAC binding updated on Port 5 for hardware 00:AB:12:CD:34:EF' },
  { source: 'zeek', message: 'DNS request parsed: 192.168.1.50 -> 8.8.8.8 | Query: api.aeroguard.internal | Record: A' },
  { source: 'netflow', message: 'Ingestion buffer status: 98.4% capacity. Packet sniffer capturing at 100Mbps' },
  { source: 'intel', message: 'IP reputation score: 104.22.4.92 flagged with 0% risk (Cloudflare gateway)' },
  { source: 'suricata', message: 'Rules check: Reloaded 14,204 threat intelligence signatures successfully' }
];

const LiveSOCView = ({ trafficMetrics, defenseLogs, systemStatus }) => {
  const [logs, setLogs] = useState([]);
  const [cliInput, setCliInput] = useState('');
  const [consoleFeedback, setConsoleFeedback] = useState('');
  
  // SIEM Alarm search data table matching Kibana screenshot
  const [alarmsTable, setAlarmsTable] = useState([
    { id: 1, time: 'Just Now', title: 'SSH Bruteforce Attack', src: '192.168.1.200', dst: '192.168.1.10', risk: 'high', tag: 'Identified Threat' },
    { id: 2, time: '3m ago', title: 'Port Scan from Camera Subnet', src: '192.168.1.88', dst: '10.8.100.4', risk: 'medium', tag: 'Suspicious Flow' },
    { id: 3, time: '12m ago', title: 'Unauthorized HTTP Access', src: '192.168.1.201', dst: '192.168.1.5', risk: 'medium', tag: 'Identified Threat' },
    { id: 4, time: '28m ago', title: 'Google DNS Activity Outbound', src: '192.168.1.50', dst: '8.8.8.8', risk: 'low', tag: 'Safe Broadcast' }
  ]);

  const [threatIntel] = useState([
    { ip: '185.220.101.5', source: 'Tor Project Blocklist', reputation: 'MALICIOUS', confidence: 98 },
    { ip: '198.51.100.42', source: 'AlienVault OTX', reputation: 'SUSPICIOUS', confidence: 84 },
    { ip: '8.8.8.8', source: 'Google DNS Reputation', reputation: 'SAFE', confidence: 100 }
  ]);

  const terminalEndRef = useRef(null);

  // Scroll to bottom of terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Log emulator packet ingestion loop
  useEffect(() => {
    const initialLogs = Array.from({ length: 15 }, () => {
      const randomEvent = MOCK_EVENTS[Math.floor(Math.random() * MOCK_EVENTS.length)];
      const randOffset = Math.floor(Math.random() * 60);
      const time = new Date(Date.now() - randOffset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return { time, ...randomEvent };
    }).sort((a, b) => a.time.localeCompare(b.time));
    
    setLogs(initialLogs);

    const interval = setInterval(() => {
      const randomEvent = MOCK_EVENTS[Math.floor(Math.random() * MOCK_EVENTS.length)];
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLogs((prev) => [...prev, { time, ...randomEvent }].slice(-50)); // Keep last 50
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  // Shell Command Simulator Handler
  const handleCliSubmit = (e) => {
    e.preventDefault();
    if (!cliInput.trim()) return;
    
    const command = cliInput.trim().toLowerCase();
    let feedback = '';

    if (command === 'help') {
      feedback = 'AeroGuard SIEM core CLI options: [status] [flush-buffers] [reload-signatures] [interfaces]';
    } else if (command === 'status') {
      feedback = 'SYSTEM: ACTIVE | INGEST RATE: ' + trafficMetrics.packet_rate + ' PPS | SNIFFER MODE: High-Fidelity';
    } else if (command === 'flush-buffers') {
      feedback = 'SUCCESS: Flushed 14,209 cached TCP stream structures. Buffer load reset to 0%.';
    } else if (command === 'reload-signatures') {
      feedback = 'SUCCESS: Reloaded 14,204 threat intelligence rules files.';
    } else if (command === 'interfaces') {
      feedback = 'INTERFACES: eth0 [CONNECTED, 100Mbps] | wlan0 [DISCONNECTED] | lo [127.0.0.1, Active]';
    } else {
      feedback = `COMMAND NOT FOUND: "${cliInput}". Type "help" to see active CLI registers.`;
    }

    setConsoleFeedback(feedback);
    
    // Add command to tailing logs as log entry
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { time, source: 'admin', message: `admin_session> ${cliInput}` }]);
    if (feedback) {
      setTimeout(() => {
        setLogs(prev => [...prev, { time, source: 'system', message: feedback }]);
      }, 300);
    }
    
    setCliInput('');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: 16, height: '100%', width: '100%' }}>
      
      {/* Left Column: Severity Bar Chart & Threat Intel mapping */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', overflowY: 'auto' }}>
        
        {/* Severity Bar Chart */}
        <div className="siem-panel hud-panel">
          <div className="panel-header">
            <h4 className="panel-title">
              📊 SIEM - Alert Severity Frequency
            </h4>
          </div>
          <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 8 }}>
            Volume count of anomalies grouped by severity class.
          </p>
          <SiemSeverityBar systemStatus={systemStatus} />
        </div>

        {/* Threat Intelligence matches */}
        <div className="siem-panel hud-panel">
          <div className="panel-header">
            <h4 className="panel-title">
              <Layers size={14} color="var(--cyber-accent)" /> Threat Intelligence IOC Matches
            </h4>
          </div>
          <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 12 }}>
            Real-time checking of connections against AlienVault and Tor Project blocklists.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {threatIntel.map((ioc, idx) => {
              const color = ioc.reputation === 'MALICIOUS' ? 'var(--cyber-danger)' : ioc.reputation === 'SUSPICIOUS' ? 'var(--cyber-warn)' : 'var(--cyber-safe)';
              const bg = ioc.reputation === 'MALICIOUS' ? 'rgba(255,59,59,0.08)' : ioc.reputation === 'SUSPICIOUS' ? 'rgba(217,119,6,0.08)' : 'rgba(0,163,110,0.08)';
              
              return (
                <div 
                  key={idx} 
                  style={{
                    background: bg,
                    border: `1px solid ${color}25`,
                    borderRadius: 4,
                    padding: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>
                      {ioc.ip}
                    </strong>
                    <span 
                      style={{ 
                        fontSize: '0.55rem', 
                        fontWeight: 900, 
                        color: color, 
                        border: `1px solid ${color}33`, 
                        padding: '1px 5px', 
                        borderRadius: 12 
                      }}
                    >
                      {ioc.reputation}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                    <span>Feeder: {ioc.source}</span>
                    <span>Conf: {ioc.confidence}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Right Column: Discover Tailing Terminal Console & Kibana SIEM Alarm Table */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', overflowY: 'auto' }}>
        
        {/* Terminal CRT with shell command prompt */}
        <div className="siem-panel hud-panel" style={{ flex: 'none' }}>
          <div className="panel-header">
            <h4 className="panel-title">
              <Terminal size={14} color="var(--cyber-accent)" /> Discover - Ingest Terminal (eth0)
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--cyber-safe)' }}>
              <RefreshCw size={10} style={{ animation: 'spin 4s linear infinite' }} />
              Tailing Raw NetFlow packets...
            </div>
          </div>

          <div className="terminal-crt-wrapper">
            <div className="crt-scanlines"></div>
            <div className="terminal-crt">
              {logs.map((log, idx) => {
                let badgeColor = 'var(--text-muted)';
                if (log.source === 'suricata') badgeColor = 'var(--cyber-danger)';
                if (log.source === 'intel') badgeColor = 'var(--cyber-warn)';
                if (log.source === 'zeek') badgeColor = 'var(--cyber-accent)';
                if (log.source === 'admin') badgeColor = 'cyan';
                if (log.source === 'system') badgeColor = 'var(--cyber-safe)';
                
                return (
                  <div key={idx} className="terminal-line">
                    <span className="t-time">[{log.time}]</span>
                    <span className="t-src" style={{ color: badgeColor }}>[{log.source}]</span>
                    <span className="t-msg" style={{ color: log.source === 'admin' ? '#00e5ff' : log.source === 'system' ? '#00ff88' : '' }}>
                      {log.message}
                    </span>
                  </div>
                );
              })}
              <div ref={terminalEndRef} />
            </div>

            {/* Interactive Shell Input Prompt */}
            <form onSubmit={handleCliSubmit} className="terminal-prompt-wrapper">
              <span className="terminal-prompt-lbl">AEROGUARD_SOC_ADMIN@eth0:~$</span>
              <input 
                className="terminal-prompt-input"
                type="text"
                placeholder="type help to see CLI commands..."
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
              />
            </form>
          </div>
        </div>

        {/* Kibana SIEM - Alarm Search Grid (Direct screenshot replication!) */}
        <div className="siem-panel hud-panel" style={{ flex: 1 }}>
          <div className="panel-header">
            <h4 className="panel-title">
              🔍 SIEM - Alarm Search & Audit
            </h4>
          </div>
          
          <div className="siem-table-container">
            <table className="siem-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Alarm Title</th>
                  <th>Source IP</th>
                  <th>Destination IP</th>
                  <th>Risk Class</th>
                  <th>Tag Type</th>
                </tr>
              </thead>
              <tbody>
                {alarmsTable.map((alarm) => (
                  <tr key={alarm.id} className={alarm.risk === 'high' ? 'active-risk-row' : ''}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{alarm.time}</td>
                    <td style={{ fontWeight: 600 }}>{alarm.title}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{alarm.src}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{alarm.dst}</td>
                    <td>
                      <span className={`risk-class-badge ${alarm.risk}`}>
                        {alarm.risk}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{alarm.tag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

export default LiveSOCView;
