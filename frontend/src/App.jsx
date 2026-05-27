import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import CentralSOCView from './components/CentralSOCView';
import LiveSOCView from './components/LiveSOCView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import ServiceRequestsView from './components/ServiceRequestsView';
import { Search, RefreshCw, ShieldAlert, Shield, Radio, Database, Terminal } from 'lucide-react';

const BACKEND_URL = 'http://127.0.0.1:8050';
const WS_URL = 'ws://127.0.0.1:8050/ws';

function App() {
  // WebSockets/API State Bindings
  const [isConnected, setIsConnected] = useState(false);
  const [currentTab, setCurrentTab] = useState('overview');
  const [theme, setTheme] = useState('dark'); // Default to dark mode to match user reference image
  const [queryText, setQueryText] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [systemStatus, setSystemStatus] = useState({
    mode: 'AUTOMATIC',
    sniffer_mode: 'High-Fidelity Emulator',
    packets_total: 0,
    active_attack: null,
    active_threat_level: 'GREEN'
  });
  const [trafficMetrics, setTrafficMetrics] = useState({
    packet_rate: 0,
    byte_rate: 0,
    unique_src_ips: 0,
    unique_dst_ips: 0,
    unique_dst_ports: 0,
    tcp_ratio: 0,
    udp_ratio: 0,
    icmp_ratio: 0,
    avg_packet_size: 0,
    payload_entropy: 0
  });
  const [aiEvaluation, setAiEvaluation] = useState({
    threat_score: 10.0,
    threat_type: 'Normal Traffic',
    mitre_code: 'N/A',
    mitre_technique: 'None',
    anomaly_score: 10.0,
    classification_score: 10.0,
    explanation: 'AeroGuard AI scanning packet streams...'
  });
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] });
  const [propagationRisks, setPropagationRisks] = useState([]);
  const [defenseLogs, setDefenseLogs] = useState([]);
  const [blockedIps, setBlockedIps] = useState([]);

  // Theme Sync Handler
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const handleSearchSubmit = () => {
    console.log(`[SIEM Search] Query executed: ${queryText}`);
  };

  // WebSocket Connection Management
  useEffect(() => {
    let ws;
    let reconnectInterval;

    const connectWS = () => {
      console.log('[*] Connecting to AeroGuard-AI Live Telemetry Stream...');
      ws = new WebSocket(WS_URL);

      ws.onopen = () => {
        setIsConnected(true);
        console.log('[+] WebSocket Connected successfully.');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Hydrate react state binders
          if (data.system_status) setSystemStatus(data.system_status);
          if (data.traffic_metrics) setTrafficMetrics(data.traffic_metrics);
          if (data.ai_threat_evaluation) setAiEvaluation(data.ai_threat_evaluation);
          if (data.digital_twin_topology) setGraphData(data.digital_twin_topology);
          if (data.propagation_risks) setPropagationRisks(data.propagation_risks);
          if (data.defense_logs) setDefenseLogs(data.defense_logs);
          if (data.blocked_ips) setBlockedIps(data.blocked_ips);
        } catch (err) {
          console.error('[!] Error parsing WebSocket packet: ', err);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        console.log('[-] WebSocket closed. Attempting auto-reconnect...');
        reconnectInterval = setTimeout(connectWS, 3000);
      };

      ws.onerror = (err) => {
        console.error('[!] WebSocket encountered an error: ', err);
        ws.close();
      };
    };

    connectWS();

    return () => {
      if (ws) ws.close();
      if (reconnectInterval) clearTimeout(reconnectInterval);
    };
  }, []);

  // --- API SERVICE HANDLERS ---
  const handleToggleMode = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/toggle-mode`, { method: 'POST' });
    } catch (err) {
      console.error('[!] Error toggling mode:', err);
    }
  };

  const handleQuarantine = async (nodeId) => {
    try {
      await fetch(`${BACKEND_URL}/api/quarantine/${nodeId}`, { method: 'POST' });
    } catch (err) {
      console.error('[!] Error isolating device:', err);
    }
  };

  const handleRestore = async (nodeId) => {
    try {
      await fetch(`${BACKEND_URL}/api/restore/${nodeId}`, { method: 'POST' });
    } catch (err) {
      console.error('[!] Error reconnecting device:', err);
    }
  };

  const handleTriggerAttack = async (attackType) => {
    try {
      await fetch(`${BACKEND_URL}/api/trigger-attack/${attackType}`, { method: 'POST' });
    } catch (err) {
      console.error('[!] Error triggering simulation:', err);
    }
  };

  const handleStopAttack = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/stop-attack`, { method: 'POST' });
    } catch (err) {
      console.error('[!] Error halting simulation:', err);
    }
  };

  const handleFlushLogs = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/flush-logs`, { method: 'POST' });
    } catch (err) {
      console.error('[!] Error flushing alerts:', err);
    }
  };

  const isRedAlert = systemStatus.active_threat_level === 'RED';

  return (
    <div className={`siem-shell ${isRedAlert ? 'red-alert-active' : ''}`} data-theme={theme}>
      {/* Dynamic Keyframes for HUD indicators */}
      <style>{`
        @keyframes custom-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: custom-spin 0.8s linear infinite;
        }
        @keyframes custom-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.97); }
        }
        .pulse-animation {
          animation: custom-pulse 1.8s infinite ease-in-out;
        }
      `}</style>

      {/* Kibana Collapsible Sidebar Navigation */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        theme={theme}
        toggleTheme={toggleTheme}
        isConnected={isConnected}
        snifferMode={systemStatus.sniffer_mode}
        packetsTotal={systemStatus.packets_total}
        isRedAlert={isRedAlert}
      />

      <div className="siem-workspace">
        {/* Top Kibana Search & Filter Query Bar */}
        <div className="siem-query-bar">
          <div className="query-search-container">
            <span className="query-filter-badge">
              risk_class: "Medium, High"
            </span>
            <div className="query-input-wrapper">
              <Search size={14} className="query-input-icon" />
              <input 
                className="query-input" 
                placeholder="Search SIEM logs, signatures, or IP classes (e.g. 192.168.1.0/24)..." 
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearchSubmit();
                  }
                }}
              />
            </div>
          </div>
          
          <div className="query-actions">
            <button 
              onClick={handleRefresh}
              style={{ 
                height: 34, 
                display: 'flex', 
                alignItems: 'center', 
                gap: 8, 
                background: 'var(--bg-panel)', 
                border: '1px solid var(--border-color)', 
                padding: '0 12px',
                color: 'var(--text-main)',
                cursor: 'pointer',
                borderRadius: 4
              }}
            >
              <RefreshCw size={14} className={isRefreshing ? 'spin-animation' : ''} />
              <span>Refresh</span>
            </button>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              Last 15m
            </span>
          </div>
        </div>

        {/* Sub-Header SOC Counter Bar */}
        <div className="soc-counter-bar">
          {/* DEFCON Level */}
          <div className="counter-bar-item">
            <div className="c-bar-icon" style={{ 
              background: isRedAlert ? 'rgba(255, 59, 59, 0.08)' : systemStatus.active_threat_level === 'YELLOW' ? 'rgba(217, 119, 6, 0.08)' : 'rgba(0, 163, 110, 0.08)',
              color: isRedAlert ? 'var(--cyber-danger)' : systemStatus.active_threat_level === 'YELLOW' ? 'var(--cyber-warn)' : 'var(--cyber-safe)' 
            }}>
              <ShieldAlert size={18} />
            </div>
            <div className="c-bar-details">
              <span className="c-bar-title">DEFCON STATUS</span>
              <span className="c-bar-value" style={{ 
                color: isRedAlert ? 'var(--cyber-danger)' : systemStatus.active_threat_level === 'YELLOW' ? 'var(--cyber-warn)' : 'var(--cyber-safe)',
                fontWeight: 900 
              }}>
                {systemStatus.active_threat_level} ALERT
              </span>
            </div>
          </div>

          {/* Compliance Rating */}
          <div className="counter-bar-item">
            <div className="c-bar-icon" style={{ 
              background: isRedAlert ? 'rgba(255, 59, 59, 0.08)' : 'rgba(0, 163, 110, 0.08)',
              color: isRedAlert ? 'var(--cyber-danger)' : 'var(--cyber-safe)' 
            }}>
              <Shield size={18} />
            </div>
            <div className="c-bar-details">
              <span className="c-bar-title">AUTONOMOUS AUDIT</span>
              <span className={`c-bar-status-tag ${isRedAlert ? 'breach' : 'secure'}`}>
                {isRedAlert ? 'BREACHED' : '100% SECURE'}
              </span>
            </div>
          </div>

          {/* Ingest PPS Rate */}
          <div className="counter-bar-item">
            <div className="c-bar-icon" style={{ background: 'rgba(0, 109, 228, 0.08)', color: 'var(--cyber-accent)' }}>
              <Radio size={18} className={trafficMetrics.packet_rate > 0 ? 'pulse-animation' : ''} />
            </div>
            <div className="c-bar-details" style={{ flex: 1 }}>
              <span className="c-bar-title">INGEST BUFFER RATE</span>
              <span className="c-bar-value">{trafficMetrics.packet_rate} PPS</span>
              <div className="progress-track-wrapper">
                <div 
                  className="progress-fill-bar" 
                  style={{ width: `${Math.min((trafficMetrics.packet_rate / 1500) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Packets Ingested */}
          <div className="counter-bar-item">
            <div className="c-bar-icon" style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-main)' }}>
              <Database size={18} />
            </div>
            <div className="c-bar-details">
              <span className="c-bar-title">TOTAL SIEM PACKETS</span>
              <span className="c-bar-value">{systemStatus.packets_total.toLocaleString()} PKTS</span>
            </div>
          </div>

          {/* Active threat/alerts */}
          <div className="counter-bar-item">
            <div className="c-bar-icon" style={{ 
              background: defenseLogs.length > 0 ? 'rgba(255, 59, 59, 0.08)' : 'rgba(0, 163, 110, 0.08)',
              color: defenseLogs.length > 0 ? 'var(--cyber-danger)' : 'var(--cyber-safe)'
            }}>
              <Terminal size={18} />
            </div>
            <div className="c-bar-details">
              <span className="c-bar-title">ACTIVE AUDIT THREATS</span>
              <span className="c-bar-value" style={{ color: defenseLogs.length > 0 ? 'var(--cyber-danger)' : 'var(--cyber-safe)' }}>
                {defenseLogs.filter(log => log.action_type === 'QUARANTINE').length} Active Threats
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Main Body Content */}
        <main className="siem-content">
          {['overview', 'infra', 'ingest', 'engine', 'defense'].includes(currentTab) && (
            <CentralSOCView
              defenseLogs={defenseLogs}
              propagationRisks={propagationRisks}
              trafficMetrics={trafficMetrics}
              graphData={graphData}
              systemStatus={systemStatus}
              aiEvaluation={aiEvaluation}
              onQuarantine={handleQuarantine}
              onRestore={handleRestore}
              onToggleMode={handleToggleMode}
              onTriggerAttack={handleTriggerAttack}
              onStopAttack={handleStopAttack}
              onFlushLogs={handleFlushLogs}
              initialStage={currentTab}
              queryText={queryText}
            />
          )}

          {currentTab === 'analytics' && (
            <AnalyticsView
              defenseLogs={defenseLogs}
              blockedIps={blockedIps}
              systemStatus={systemStatus}
              nodesData={graphData}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              systemStatus={systemStatus}
              onToggleMode={handleToggleMode}
            />
          )}

          {currentTab === 'services' && (
            <ServiceRequestsView />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
