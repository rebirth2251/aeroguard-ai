import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Cpu, HardDrive, RefreshCw, Terminal, Play } from 'lucide-react';

const NodeDiagnosticPanel = ({ node, onQuarantine, onRestore, onClose }) => {
  const { label, ip, type, segment, status } = node.data;
  const nodeId = node.id;

  // Real-time telemetry state
  const [telemetry, setTelemetry] = useState({ cpu: 10, ram: 25, latency: 4 });
  const [isScanning, setIsScanning] = useState(false);
  const [scanLogs, setScanLogs] = useState(['AeroGuard IDS: Ready for node diagnostics.']);

  // Dynamic Telemetry Simulator
  useEffect(() => {
    // Setup initial baseline depending on device security status
    let cpuBaseline = 12;
    let ramBaseline = 35;
    let latencyBaseline = 3;

    if (status === 'INFECTED') {
      cpuBaseline = 92;
      ramBaseline = 85;
      latencyBaseline = 380;
    } else if (status === 'SUSPICIOUS') {
      cpuBaseline = 54;
      ramBaseline = 62;
      latencyBaseline = 72;
    } else if (status === 'QUARANTINED') {
      cpuBaseline = 2;
      ramBaseline = 8;
      latencyBaseline = 0; // Blocked
    }

    setTelemetry({
      cpu: cpuBaseline,
      ram: ramBaseline,
      latency: latencyBaseline
    });

    // Fluctuate stats periodically
    const interval = setInterval(() => {
      setTelemetry(prev => {
        if (status === 'QUARANTINED') {
          return { cpu: 1, ram: 7, latency: 0 };
        }
        const offsetCpu = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const offsetRam = Math.floor(Math.random() * 3) - 1; // -1 to +1
        const offsetLat = Math.floor(Math.random() * 8) - 4; // -4 to +4
        
        return {
          cpu: Math.max(2, Math.min(100, prev.cpu + offsetCpu)),
          ram: Math.max(5, Math.min(100, prev.ram + offsetRam)),
          latency: Math.max(1, prev.latency + offsetLat)
        };
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [status]);

  // Antivirus Scan Simulator
  const handleAvScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanLogs([`[info] Starting local antivirus scan for ${label}...`]);

    const steps = [
      { text: '[info] Mounting file systems for deep inspection...', delay: 500 },
      { text: '[scan] Scanning active running processes...', delay: 1000 },
      { text: '[scan] Checking TCP sockets and active binding states...', delay: 1500 },
      { text: status === 'INFECTED' 
          ? '[alert] DANGER: Found malicious credential harvester in /tmp/ssh_brute'
          : '[info] No malicious binaries found in standard locations.', delay: 2000 },
      { text: status === 'INFECTED'
          ? '[mitigation] Quarantine recommendation: HIGH. Restricting VLAN access.'
          : '[success] Local virus scan completed. Core normal.', delay: 2500 }
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setScanLogs(prev => [...prev, step.text]);
        if (step.text.includes('completed') || step.text.includes('recommendation')) {
          setIsScanning(false);
        }
      }, step.delay);
    });
  };

  // Port mapping
  const portsList = [
    { port: 22, name: 'SSH', status: status === 'QUARANTINED' ? 'BLOCKED' : status === 'INFECTED' ? 'ACTIVE' : 'LISTENING' },
    { port: 80, name: 'HTTP', status: status === 'QUARANTINED' ? 'BLOCKED' : 'LISTENING' },
    { port: 443, name: 'HTTPS', status: status === 'QUARANTINED' ? 'BLOCKED' : 'LISTENING' },
    { port: 1883, name: 'MQTT', status: status === 'QUARANTINED' ? 'BLOCKED' : type === 'iot' ? 'ACTIVE' : 'CLOSED' }
  ];

  return (
    <div className="siem-diagnostic-drawer">
      {/* Header */}
      <div className="drawer-header">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span 
            style={{ 
              fontSize: '0.6rem', 
              fontWeight: 700, 
              color: status === 'INFECTED' ? 'var(--cyber-danger)' : 'var(--text-muted)',
              textTransform: 'uppercase' 
            }}
          >
            {type} Network Diagnostic Twin
          </span>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {label}
          </h4>
        </div>
        <button className="drawer-close-btn" onClick={onClose} title="Close diagnostics">
          <X size={16} />
        </button>
      </div>

      {/* Basic Node Metadata */}
      <div 
        style={{ 
          fontSize: '0.7rem', 
          background: 'var(--bg-app)', 
          border: '1px solid var(--border-color)', 
          padding: 8, 
          borderRadius: 4, 
          marginBottom: 12 
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
          <span style={{ color: 'var(--text-muted)' }}>IP Address:</span>
          <strong style={{ fontFamily: 'var(--font-mono)' }}>{ip}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
          <span style={{ color: 'var(--text-muted)' }}>VLAN Segment:</span>
          <strong>{segment}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-muted)' }}>Security State:</span>
          <strong 
            style={{ 
              color: status === 'INFECTED' 
                ? 'var(--cyber-danger)' 
                : status === 'SUSPICIOUS' 
                  ? 'var(--cyber-warn)' 
                  : status === 'SAFE' 
                    ? 'var(--cyber-safe)' 
                    : 'var(--text-muted)' 
            }}
          >
            {status}
          </strong>
        </div>
      </div>

      {/* Telemetry Meters */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        <div className="drawer-meter-row">
          <div className="drawer-meter-header">
            <span><Cpu size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} /> CPU Ingestion load</span>
            <span>{telemetry.cpu}%</span>
          </div>
          <div className="drawer-meter-bar">
            <div 
              className="drawer-meter-fill" 
              style={{ 
                width: `${telemetry.cpu}%`, 
                background: telemetry.cpu > 80 ? 'var(--cyber-danger)' : telemetry.cpu > 50 ? 'var(--cyber-warn)' : 'var(--cyber-safe)' 
              }}
            ></div>
          </div>
        </div>

        <div className="drawer-meter-row">
          <div className="drawer-meter-header">
            <span><HardDrive size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} /> RAM Buffer Allocation</span>
            <span>{telemetry.ram}%</span>
          </div>
          <div className="drawer-meter-bar">
            <div 
              className="drawer-meter-fill" 
              style={{ 
                width: `${telemetry.ram}%`, 
                background: telemetry.ram > 80 ? 'var(--cyber-danger)' : 'var(--cyber-accent)' 
              }}
            ></div>
          </div>
        </div>

        <div className="drawer-meter-row">
          <div className="drawer-meter-header">
            <span>⚡ Ingress Ping Latency</span>
            <span>{status === 'QUARANTINED' ? 'BLOCKED' : `${telemetry.latency} ms`}</span>
          </div>
          <div className="drawer-meter-bar">
            <div 
              className="drawer-meter-fill" 
              style={{ 
                width: status === 'QUARANTINED' ? '0%' : `${Math.min(100, (telemetry.latency / 400) * 100)}%`, 
                background: telemetry.latency > 200 ? 'var(--cyber-danger)' : 'var(--cyber-safe)' 
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Port Scanner Grid */}
      <div style={{ marginBottom: 12 }}>
        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          SIEM - Common Port Listeners
        </span>
        <div className="drawer-ports-grid">
          {portsList.map((p, idx) => (
            <div key={idx} className="drawer-port-cell">
              <span>{p.port}/{p.name}</span>
              <span 
                style={{ 
                  fontSize: '0.55rem', 
                  fontWeight: 800, 
                  color: p.status === 'BLOCKED' ? 'var(--cyber-inactive)' : p.status === 'ACTIVE' ? 'var(--cyber-danger)' : 'var(--cyber-safe)' 
                }}
              >
                {p.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Antivirus deep scanner terminal */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            AeroGuard AV-Diagnostic Terminal
          </span>
          <button 
            onClick={handleAvScan} 
            disabled={isScanning || status === 'QUARANTINED'}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              cursor: (isScanning || status === 'QUARANTINED') ? 'not-allowed' : 'pointer', 
              color: 'var(--cyber-accent)',
              fontSize: '0.65rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 2
            }}
          >
            <Play size={10} /> RUN SCAN
          </button>
        </div>

        <div className="drawer-diag-console">
          {scanLogs.map((log, idx) => {
            let logColor = '#00ff88';
            if (log.includes('[alert]')) logColor = 'var(--cyber-danger)';
            if (log.includes('[scan]')) logColor = '#00bfff';
            if (log.includes('[info]')) logColor = 'var(--text-muted)';
            
            return (
              <div key={idx} style={{ color: logColor, marginBottom: 2 }}>
                {log}
              </div>
            );
          })}
        </div>
      </div>

      {/* Direct Quarantine Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        {status === 'QUARANTINED' ? (
          <button 
            className="btn-restore"
            onClick={() => onRestore(nodeId)}
            style={{
              flex: 1,
              background: 'rgba(0, 163, 110, 0.08)',
              border: '1px solid rgba(0, 163, 110, 0.2)',
              color: 'var(--cyber-safe)',
              padding: '8px',
              borderRadius: 4,
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              textTransform: 'uppercase'
            }}
          >
            🔓 Reconnect Subnet Segment
          </button>
        ) : (
          <button 
            className="btn-quarantine"
            onClick={() => onQuarantine(nodeId)}
            style={{
              flex: 1,
              background: 'rgba(209, 26, 42, 0.08)',
              border: '1px solid rgba(209, 26, 42, 0.2)',
              color: 'var(--cyber-danger)',
              padding: '8px',
              borderRadius: 4,
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              textTransform: 'uppercase'
            }}
          >
            🔒 Force Device Quarantine
          </button>
        )}
      </div>
    </div>
  );
};

export default NodeDiagnosticPanel;
