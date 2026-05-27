import React, { useState } from 'react';
import { 
  Shield, Eye, FileSpreadsheet, Sun, Moon, ChevronLeft, ChevronRight, 
  Terminal, Settings, LayoutGrid, AlertTriangle, Wrench, Layers, 
  FileText, Activity, Users, Radio
} from 'lucide-react';

const Navigation = ({ 
  currentTab, 
  setCurrentTab, 
  theme, 
  toggleTheme, 
  isConnected, 
  snifferMode, 
  packetsTotal,
  isRedAlert,
  alertCount = 12
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dashboardsExpanded, setDashboardsExpanded] = useState(true);

  const toggleCollapse = () => {
    setIsCollapsed(prev => !prev);
  };

  const toggleDashboards = () => {
    setDashboardsExpanded(prev => !prev);
  };

  return (
    <aside className={`siem-sidebar ${isCollapsed ? 'collapsed' : ''}`} style={{ transition: 'width 0.2s ease' }}>
      {/* Sidebar Header Logo */}
      <div className="sidebar-header" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <Shield 
          size={20} 
          color={isRedAlert ? 'var(--cyber-danger)' : 'var(--cyber-accent)'} 
          style={{ 
            filter: `drop-shadow(0 0 6px ${isRedAlert ? 'var(--cyber-danger)' : 'rgba(0, 191, 255, 0.4)'})`,
            flexShrink: 0 
          }} 
        />
        {!isCollapsed && (
          <h1 
            style={{ 
              fontFamily: 'var(--font-sans)', 
              fontWeight: 800, 
              fontSize: '0.85rem', 
              letterSpacing: '1px', 
              color: '#ffffff',
              whiteSpace: 'nowrap'
            }}
          >
            SOC AS-A-SERVICE
          </h1>
        )}
      </div>

      {/* Navigation Menu - Matches Reference Image exactly */}
      <div className="sidebar-menu" style={{ flex: 1, overflowY: 'auto' }}>
        {/* Dashboards Section */}
        <div>
          <button 
            className={`sidebar-item ${(currentTab === 'overview' || currentTab === 'engine') ? 'active' : ''}`}
            onClick={toggleDashboards}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            title="Dashboards"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <LayoutGrid size={16} />
              {!isCollapsed && <span>Dashboards</span>}
            </div>
            {!isCollapsed && (
              <span style={{ fontSize: '0.6rem', transition: 'transform 0.2s', transform: dashboardsExpanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
                ▼
              </span>
            )}
          </button>

          {dashboardsExpanded && !isCollapsed && (
            <div style={{ paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4, marginBottom: 4 }}>
              <button 
                onClick={() => setCurrentTab('overview')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: currentTab === 'overview' ? 'var(--cyber-accent)' : '#7d8c9e',
                  fontSize: '0.78rem',
                  fontWeight: currentTab === 'overview' ? 700 : 500,
                  textAlign: 'left',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  borderLeft: `2px solid ${currentTab === 'overview' ? 'var(--cyber-accent)' : 'transparent'}`
                }}
              >
                Monitoring Overview
              </button>
              <button 
                onClick={() => setCurrentTab('engine')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: currentTab === 'engine' ? 'var(--cyber-accent)' : '#7d8c9e',
                  fontSize: '0.78rem',
                  fontWeight: currentTab === 'engine' ? 700 : 500,
                  textAlign: 'left',
                  padding: '6px 12px',
                  cursor: 'pointer',
                  borderLeft: `2px solid ${currentTab === 'engine' ? 'var(--cyber-accent)' : 'transparent'}`
                }}
              >
                Monitoring Use Cases
              </button>
            </div>
          )}
        </div>

        {/* Alerts Section */}
        <button 
          className={`sidebar-item ${currentTab === 'defense' ? 'active' : ''}`}
          onClick={() => setCurrentTab('defense')}
          title="Triage Alerts & Autonomous Mitigations"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
            <AlertTriangle size={16} style={{ color: alertCount > 0 ? 'var(--cyber-danger)' : 'inherit' }} />
            {!isCollapsed && <span style={{ flex: 1 }}>Alerts</span>}
            {!isCollapsed && alertCount > 0 && (
              <span 
                style={{ 
                  background: 'var(--cyber-danger)', 
                  color: '#fff', 
                  fontSize: '0.62rem', 
                  padding: '1px 5px', 
                  borderRadius: 8, 
                  fontWeight: 800 
                }}
              >
                {alertCount}
              </span>
            )}
          </div>
        </button>

        {/* Service Requests */}
        <button 
          className={`sidebar-item ${currentTab === 'services' ? 'active' : ''}`}
          onClick={() => setCurrentTab('services')}
          title="Service Requests"
        >
          <Wrench size={16} />
          {!isCollapsed && <span>Service Requests</span>}
        </button>

        {/* My Assets */}
        <button 
          className={`sidebar-item ${currentTab === 'infra' ? 'active' : ''}`}
          onClick={() => setCurrentTab('infra')}
          title="Connected Assets & Topology Twin"
        >
          <Layers size={16} />
          {!isCollapsed && <span>My Assets</span>}
        </button>


        {/* Forensic Analysis (Live Ingest Terminals) */}
        <button 
          className={`sidebar-item ${currentTab === 'ingest' ? 'active' : ''}`}
          onClick={() => setCurrentTab('ingest')}
          title="Live Network Forensic Streams"
        >
          <Activity size={16} />
          {!isCollapsed && <span>Forensic Analysis</span>}
        </button>

        {/* Audit Logs */}
        <button 
          className={`sidebar-item ${currentTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setCurrentTab('analytics')}
          title="Threat Hunting Query Logs"
        >
          <FileSpreadsheet size={16} />
          {!isCollapsed && <span>Audit Logs</span>}
        </button>

        {/* Settings */}
        <button 
          className={`sidebar-item ${currentTab === 'settings' ? 'active' : ''}`}
          onClick={() => setCurrentTab('settings')}
          title="Settings"
        >
          <Settings size={16} />
          {!isCollapsed && <span>Settings</span>}
        </button>
      </div>

      {/* Sidebar Footer Stats & Theme Toggle */}
      <div className="sidebar-footer" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
        {/* Connection heartbeat */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.7rem', padding: '0 4px' }}>
          <span style={{ 
            width: 8, 
            height: 8, 
            borderRadius: '50%', 
            background: isConnected ? 'var(--cyber-safe)' : 'var(--cyber-inactive)', 
            display: 'inline-block', 
            boxShadow: isConnected ? '0 0 8px var(--cyber-safe)' : 'none' 
          }}></span>
          {!isCollapsed && (
            <span style={{ color: isConnected ? 'var(--cyber-safe)' : 'var(--text-muted)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
              {isConnected ? 'LIVE MONITOR' : 'LINK OFFLINE'}
            </span>
          )}
        </div>

        {/* Network Sniff Metrics */}
        {!isCollapsed && (
          <div className="sidebar-stats" style={{ background: 'rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div className="stat-row">
              <span>FLOWS:</span>
              <span style={{ color: 'var(--cyber-accent)', fontWeight: 700 }}>{snifferMode.substring(0, 13)}</span>
            </div>
            <div className="stat-row">
              <span>INGEST:</span>
              <span style={{ color: 'var(--cyber-accent)', fontWeight: 700 }}>{packetsTotal} PKTS</span>
            </div>
          </div>
        )}

        {/* Control Row: theme toggler and collapse chevron */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <button 
            onClick={toggleTheme}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#b0c0d6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 4
            }}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          
          <button 
            onClick={toggleCollapse}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#b0c0d6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 4
            }}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Navigation;
