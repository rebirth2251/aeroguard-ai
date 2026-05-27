import React, { useState, useEffect } from 'react';
import AlertPanel from './AlertPanel';
import Metrics from './Metrics';
import DigitalTwin from './DigitalTwin';
import ControlRoom from './ControlRoom';
import AIExplanation from './AIExplanation';
import LiveSOCView from './LiveSOCView';
import { 
  SiemGauge, 
  SiemWordCloud, 
  SiemHeatmap, 
  SiemWorkflowPipeline,
  SocMonitoringSummaryHUD,
  AlertsBySeverityDonut,
  AlertsByStatusDonut,
  AlertsBySlaDonut,
  OpenAlertsByCategory,
  AverageLogRate,
  LogCollectionBreakdown,
  ThreatDetectionTrend
} from './SiemWidgets';
import NodeDiagnosticPanel from './NodeDiagnosticPanel';
import MitreAttackMatrix from './MitreAttackMatrix';
import { 
  Laptop, Database, Brain, ShieldCheck, Video, Server, Network, Cpu, 
  Activity, AlertTriangle, Play, RefreshCw, Layers, ArrowRight 
} from 'lucide-react';

const CentralSOCView = ({
  defenseLogs,
  propagationRisks,
  trafficMetrics,
  graphData,
  systemStatus,
  aiEvaluation,
  onQuarantine,
  onRestore,
  onToggleMode,
  onTriggerAttack,
  onStopAttack,
  onFlushLogs,
  initialStage = 'overview',
  queryText = ''
}) => {
  const [activeStage, setActiveStage] = useState(initialStage); // Default to 'overview' (the landing page)
  const [selectedNode, setSelectedNode] = useState(null);
  const [assetFilter, setAssetFilter] = useState('all'); // 'all', 'endpoints', 'users'

  // Sync stage if passed down from app shell navigation links
  useEffect(() => {
    if (initialStage) {
      setActiveStage(initialStage);
    }
  }, [initialStage]);

  // Sync stage filter if clicked from HUD or sidebar
  useEffect(() => {
    if (activeStage === 'endpoints') {
      setAssetFilter('endpoints');
    } else if (activeStage === 'users') {
      setAssetFilter('users');
    } else if (activeStage === 'infra') {
      setAssetFilter('all');
    }
  }, [activeStage]);

  // Scikit-Learn Model Retraining State
  const [trainStatus, setTrainStatus] = useState('');
  const [isTraining, setIsTraining] = useState(false);

  // Sync selected node data in case the graph state updates (e.g. node becomes quarantined)
  useEffect(() => {
    if (selectedNode) {
      const updatedNode = graphData.nodes?.find(n => n.id === selectedNode.id);
      if (updatedNode) {
        setSelectedNode(updatedNode);
      }
    }
  }, [graphData, selectedNode]);

  // Subnet filter helper if user clicks heatmap
  const handleSelectSubnet = (subnetId) => {
    console.log(`Filtering by subnet: ${subnetId}`);
    const firstNode = graphData.nodes?.find(n => n.data?.segment === subnetId);
    if (firstNode) {
      setSelectedNode(firstNode);
    }
  };

  // Scikit-Learn Retrainer Handler
  const handleTrainModel = async () => {
    setIsTraining(true);
    setTrainStatus('Extracting packet flow features and feeding into Scikit-Learn pipeline...');
    try {
      const res = await fetch('http://127.0.0.1:8050/api/train-model', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setTrainStatus('✅ Success: LSTM & XGBoost weights re-synchronized. ML models reloaded in memory.');
      } else {
        setTrainStatus(`❌ Error: ${data.error || 'Training session aborted'}`);
      }
    } catch (err) {
      setTrainStatus('❌ Connection failure: FastAPI training endpoint offline.');
    } finally {
      setIsTraining(false);
    }
  };

  // Map graph nodes to highly dynamic asset table entries
  const getAssetDetails = () => {
    let base = graphData.nodes?.map(node => {
      const status = node.data?.status || 'SAFE';
      const segment = node.data?.segment || 'Local LAN';
      const ip = node.data?.ip || 'N/A';
      const label = node.data?.label || 'Device';
      const dataType = node.data?.type || '';
      
      let type = 'IoT Device';
      let icon = <Cpu size={13} color="var(--cyber-accent)" />;
      
      if (dataType === 'endpoint') {
        type = 'User Endpoint';
        icon = <Laptop size={13} color="var(--cyber-accent)" />;
      } else if (dataType === 'server' || label.toLowerCase().includes('mainframe') || label.toLowerCase().includes('server') || label.toLowerCase().includes('db')) {
        type = 'Core Server';
        icon = <Server size={13} color="var(--cyber-accent)" />;
      } else if (dataType === 'networking' || label.toLowerCase().includes('router') || label.toLowerCase().includes('gateway') || label.toLowerCase().includes('switch')) {
        type = 'Edge Router';
        icon = <Network size={13} color="var(--cyber-accent)" />;
      } else if (label.toLowerCase().includes('cctv') || label.toLowerCase().includes('camera')) {
        type = 'IP Camera';
        icon = <Video size={13} color="var(--cyber-accent)" />;
      }

      return {
        id: node.id,
        label,
        ip,
        type,
        dataType,
        icon,
        segment,
        status,
        latency: status === 'QUARANTINED' ? 'Offline' : status === 'INFECTED' ? '92ms (High)' : '2.1ms',
        load: status === 'QUARANTINED' ? '0%' : status === 'INFECTED' ? '88% (Spiking)' : '8%'
      };
    }) || [];

    if (queryText) {
      const q = queryText.toLowerCase();
      base = base.filter(a => 
        a.label.toLowerCase().includes(q) || 
        a.ip.toLowerCase().includes(q) || 
        a.type.toLowerCase().includes(q) || 
        a.status.toLowerCase().includes(q) || 
        a.segment.toLowerCase().includes(q)
      );
    }
    return base;
  };

  const assets = getAssetDetails();

  // Define focused headers for stage discovery
  const getStageHeaders = () => {
    if (assetFilter === 'endpoints') {
      return {
        title: <>Stage 01 // Monitored User Endpoints & Workstations</>,
        banner: 'Focused catalog of active user-interactive workstations, check-in kiosks, and secure operating analyst terminals in the airport subnet.',
        icon: <Laptop size={20} color="var(--cyber-accent)" />
      };
    }
    if (assetFilter === 'users') {
      return {
        title: <>Stage 01 // Monitored User Sessions & Accounts</>,
        banner: 'Detailed inventory of operator profiles, support analyst terminals, and user gateway connections linked to secure infrastructure assets.',
        icon: <Laptop size={20} color="var(--cyber-accent)" />
      };
    }
    return {
      title: <>Stage 01 // Airport Infrastructure Topology & Asset Discovery</>,
      banner: 'Real-time physical asset discovery mapping CCTV cameras, IoT sensors, core servers, and edge routers onto an active Digital Twin topology map.',
      icon: <Laptop size={20} color="var(--cyber-accent)" />
    };
  };

  const headers = getStageHeaders();

  // Define asset filter based on local toggle state
  const getFilteredAssets = () => {
    if (assetFilter === 'endpoints') {
      return assets.filter(a => a.dataType === 'endpoint');
    }
    if (assetFilter === 'users') {
      return assets.filter(a => a.dataType === 'endpoint' || a.id === 'host');
    }
    return assets;
  };

  const filteredAssets = getFilteredAssets();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', overflowY: 'auto', paddingBottom: 24 }}>
      
      {/* 🚀 DYNAMIC BREADCRUMB INDICATOR */}
      {activeStage !== 'ingest' && (
        <div className="soc-breadcrumbs">
          <span>🏠</span>
          <span>&gt;</span>
          <span>SOC Monitoring</span>
          <span>&gt;</span>
          <span className="active" style={{ textTransform: 'capitalize' }}>
            {activeStage === 'overview' ? 'Overview' : 
             activeStage === 'infra' ? 'My Assets' : 
             activeStage === 'endpoints' ? 'Monitored Endpoints' :
             activeStage === 'users' ? 'Active Users' :
             activeStage === 'ingest' ? 'Data Streams' : 
             activeStage === 'engine' ? 'Use Cases' : 
             'Alerts Triage'}
          </span>
        </div>
      )}

      {/* 🚀 THE DYNAMIC WORKFLOW PIPELINE HUD (Matches user's reference image exactly) */}
      {activeStage !== 'ingest' && (
        <SocMonitoringSummaryHUD
          onlineCount={assets.filter(a => a.status !== 'QUARANTINED').length}
          monitoredEndpoints={assets.filter(a => a.dataType === 'endpoint').length * 200 + 400}
          monitoredUsers={2600}
          processedLogs={systemStatus.packets_total || 166600}
          securityEvents={defenseLogs.length * 3 + 24}
          triagedAlerts={defenseLogs.filter(l => l.action_type === 'QUARANTINE').length + 11}
          escalatedAlerts={defenseLogs.filter(l => l.action_type === 'QUARANTINE').length}
          activeStage={activeStage}
          onStageChange={setActiveStage}
        />
      )}

      {/* ======================================================== */}
      {/* LANDING SECTION: MONITORING OVERVIEW (Reference Image Replicant) */}
      {/* ======================================================== */}
      {activeStage === 'overview' && (
        <div className="soc-overview-grid">
          {/* Middle Row: Donut charts and category metrics bar */}
          <div className="soc-middle-row">
            <AlertsBySeverityDonut defenseLogs={defenseLogs} />
            <AlertsByStatusDonut defenseLogs={defenseLogs} />
            <AlertsBySlaDonut defenseLogs={defenseLogs} />
            <OpenAlertsByCategory systemStatus={systemStatus} />
          </div>

          {/* Bottom Row: Area rate, stacked breakdown, and lines trend */}
          <div className="soc-bottom-row">
            <AverageLogRate trafficMetrics={trafficMetrics} />
            <LogCollectionBreakdown />
            <ThreatDetectionTrend systemStatus={systemStatus} />
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 01 PANEL: AIRPORT INFRASTRUCTURE & TOPOLOGY MAP */}
      {/* ======================================================== */}
      {['infra', 'endpoints', 'users'].includes(activeStage) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="stage-focus-title">
            {headers.icon} 
            {headers.title}
          </div>
          <div className="stage-focus-banner">
            {headers.banner}
          </div>

          {/* Dynamic Asset Class Filter Selector */}
          <div style={{ 
            display: 'flex', 
            gap: 4, 
            background: 'var(--bg-panel)', 
            border: '1px solid var(--border-color)', 
            padding: 4, 
            borderRadius: 6, 
            width: 'fit-content' 
          }}>
            <button 
              onClick={() => setAssetFilter('all')} 
              style={{
                background: assetFilter === 'all' ? 'var(--cyber-accent)' : 'transparent',
                border: 'none',
                color: assetFilter === 'all' ? '#fff' : 'var(--text-muted)',
                padding: '5px 12px',
                borderRadius: 4,
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease-in-out'
              }}
            >
              All Assets ({assets.length})
            </button>
            <button 
              onClick={() => setAssetFilter('endpoints')} 
              style={{
                background: assetFilter === 'endpoints' ? 'var(--cyber-accent)' : 'transparent',
                border: 'none',
                color: assetFilter === 'endpoints' ? '#fff' : 'var(--text-muted)',
                padding: '5px 12px',
                borderRadius: 4,
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease-in-out'
              }}
            >
              Endpoints ({assets.filter(a => a.dataType === 'endpoint').length})
            </button>
            <button 
              onClick={() => setAssetFilter('users')} 
              style={{
                background: assetFilter === 'users' ? 'var(--cyber-accent)' : 'transparent',
                border: 'none',
                color: assetFilter === 'users' ? '#fff' : 'var(--text-muted)',
                padding: '5px 12px',
                borderRadius: 4,
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease-in-out'
              }}
            >
              Active Users ({assets.filter(a => a.dataType === 'endpoint' || a.id === 'host').length})
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: 16, height: '440px' }}>
            {/* Asset Inventory List */}
            <div className="siem-panel hud-panel" style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div className="panel-header">
                <h4 className="panel-title">
                  <Layers size={14} color="var(--cyber-accent)" /> Live Asset Discovery Inventory
                </h4>
                <span className="pipeline-num">{filteredAssets.length} Active Nodes</span>
              </div>
              <div className="siem-table-container" style={{ flex: 1, overflowY: 'auto' }}>
                <table className="siem-table" style={{ fontSize: '0.68rem' }}>
                  <thead>
                    <tr>
                      <th>Device Asset</th>
                      <th>Class Type</th>
                      <th>IP Endpoint</th>
                      <th>Telemetry</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssets.map((asset, idx) => (
                      <tr 
                        key={idx} 
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedNode(graphData.nodes?.find(n => n.id === asset.id))}
                        className={asset.status === 'INFECTED' ? 'active-risk-row' : ''}
                      >
                        <td style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                          {asset.icon}
                          {asset.label}
                        </td>
                        <td>{asset.type}</td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{asset.ip}</td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{asset.latency}</td>
                        <td>
                          <span className={`risk-class-badge ${asset.status === 'INFECTED' ? 'high' : asset.status === 'SUSPICIOUS' ? 'medium' : 'low'}`} style={{ fontSize: '0.52rem' }}>
                            {asset.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Topology Twin */}
            <div style={{ height: '100%', position: 'relative' }}>
              <DigitalTwin 
                graphData={graphData}
                onQuarantine={onQuarantine}
                onRestore={onRestore}
                onSelectNode={(node) => setSelectedNode(node)}
              />

              {/* Floating diagnostic overlay drawer */}
              {selectedNode && (
                <NodeDiagnosticPanel 
                  node={selectedNode}
                  onQuarantine={onQuarantine}
                  onRestore={onRestore}
                  onClose={() => setSelectedNode(null)}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 02 PANEL: DATA COLLECTION & LIVE INGEST STREAM */}
      {/* ======================================================== */}
      {activeStage === 'ingest' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="stage-focus-banner">
            Deep packet inspection parsed in real-time. NetFlow activity aggregates into Kafka buffers, displaying Suricata alert signatures and live Zeek tail streams.
          </div>

          {/* Render the full dynamic Live SOC Ingest view containing Terminal logs & data grids */}
          <LiveSOCView 
            trafficMetrics={trafficMetrics}
            defenseLogs={defenseLogs}
            systemStatus={systemStatus}
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 03 PANEL: AI/ML THREAT EVALUATION ENGINE */}
      {/* ======================================================== */}
      {activeStage === 'engine' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="stage-focus-title">
            <Brain size={20} color="var(--cyber-accent)" /> 
            Stage 03 // AI/ML Anomaly Evaluation & Classification Models
          </div>
          <div className="stage-focus-banner">
            Raw network telemetry features are parsed in real-time. High-dimensional packet sizes and payload entropy feed into LSTM sequences and XGBoost multi-class threat classifiers.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 340px', gap: 16 }}>
            {/* Speedometer Gauge & Word Cloud */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="siem-panel hud-panel">
                <div className="panel-header">
                  <h4 className="panel-title">
                    <Activity size={14} color="var(--cyber-accent)" /> Real-time Anomaly Index
                  </h4>
                </div>
                <SiemGauge score={aiEvaluation.threat_score} />
              </div>

              <div className="siem-panel hud-panel">
                <div className="panel-header">
                  <h4 className="panel-title">
                    <Cpu size={14} color="var(--cyber-accent)" /> XGBoost Signature Tags
                  </h4>
                </div>
                <SiemWordCloud systemStatus={systemStatus} propagationRisks={propagationRisks} />
              </div>
            </div>

            {/* Ingress Protocol monitor */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Metrics trafficMetrics={trafficMetrics} />
            </div>

            {/* Model Retraining Dashboard */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="siem-panel hud-panel" style={{ flex: 1 }}>
                <div className="panel-header">
                  <h4 className="panel-title">
                    <Brain size={14} color="var(--cyber-accent)" /> Scikit-Learn Model Retraining
                  </h4>
                </div>
                <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.35, marginBottom: 12 }}>
                  AeroGuard collects live network features. Click to trigger Scikit-Learn offline retraining to sync models.
                </p>

                <button
                  onClick={handleTrainModel}
                  disabled={isTraining}
                  style={{
                    width: '100%',
                    height: '34px',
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
                  <RefreshCw size={14} className={isTraining ? 'spin-animation' : ''} />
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

              {/* Subnet risk heatmaps */}
              <div className="siem-panel hud-panel">
                <div className="panel-header">
                  <h4 className="panel-title">
                    📊 SIEM Subnet Heatmap
                  </h4>
                </div>
                <div style={{ minHeight: '120px' }}>
                  <SiemHeatmap nodesData={graphData} onSelectSubnet={handleSelectSubnet} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 04 PANEL: FASTAPI AUTONOMOUS RESPONSE COMMAND */}
      {/* ======================================================== */}
      {activeStage === 'defense' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="stage-focus-title">
            <ShieldCheck size={20} color="var(--cyber-accent)" /> 
            Stage 04 // FastAPI Autonomous Mitigation & Defense Command Center
          </div>
          <div className="stage-focus-banner">
            The autonomous response engine automatically executes mitigation playbooks, quarantines compromised nodes at the router level, and populates firewalls.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr 380px', gap: 16 }}>
            {/* Threat Ingress Simulator switches */}
            <ControlRoom 
              systemStatus={systemStatus}
              nodesData={graphData}
              onToggleMode={onToggleMode}
              onQuarantine={onQuarantine}
              onRestore={onRestore}
              onTriggerAttack={onTriggerAttack}
              onStopAttack={onStopAttack}
              onFlushLogs={onFlushLogs}
            />

            {/* MITRE ATT&CK Matrix mapping */}
            <MitreAttackMatrix systemStatus={systemStatus} />

            {/* Active alerts auditing panels */}
            <AlertPanel 
              defenseLogs={defenseLogs}
              propagationRisks={propagationRisks}
            />
          </div>
        </div>
      )}

      {/* Floating Bottom AI Explanation Drawer */}
      {aiEvaluation.threat_score > 40 && (
        <div 
          style={{ 
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '600px',
            zIndex: 99,
            pointerEvents: 'auto'
          }}
        >
          <AIExplanation aiEvaluation={aiEvaluation} />
        </div>
      )}
    </div>
  );
};

export default CentralSOCView;
