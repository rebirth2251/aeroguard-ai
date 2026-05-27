import React from 'react';
import { 
  Shield, Server, Video, Network, Laptop, Activity, Brain, 
  ShieldAlert, Database, ShieldCheck, Cpu, Play, Users, FileText, 
  AlertTriangle, LayoutGrid, Terminal, ShieldAlert as AlertIcon, Layers
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, LineChart, Line, AreaChart, Area
} from 'recharts';

/**
 * Kibana Speedometer Gauge Widget
 */
export const SiemGauge = ({ score }) => {
  const cleanScore = Math.max(0, Math.min(100, score || 0));
  
  // Angle limits: -120 deg to +120 deg (span of 240 deg)
  // Arc length calculations for SVG
  const radius = 55;
  const strokeWidth = 12;
  const circumference = Math.PI * radius; // Half circle circumference
  const strokeDashoffset = circumference - (cleanScore / 100) * circumference;

  // Gauge color based on risk score
  const getGaugeColor = (val) => {
    if (val > 70) return 'var(--cyber-danger)';
    if (val > 35) return 'var(--cyber-warn)';
    return 'var(--cyber-safe)';
  };

  const currentColor = getGaugeColor(cleanScore);

  return (
    <div className="siem-gauge-container">
      <svg className="siem-gauge-svg" viewBox="0 0 140 85">
        {/* Track */}
        <path
          className="gauge-track"
          d="M 15,75 A 55,55 0 0,1 125,75"
        />
        {/* Fill */}
        <path
          className="gauge-fill"
          d="M 15,75 A 55,55 0 0,1 125,75"
          stroke={currentColor}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <div className="gauge-value">
        <span style={{ color: currentColor }}>{Math.round(cleanScore)}%</span>
      </div>
      <div className="gauge-label">SIEM - Threat Score Index</div>
    </div>
  );
};

/**
 * SIEM Tag Category / Threat Word Cloud Widget
 */
export const SiemWordCloud = ({ systemStatus, propagationRisks }) => {
  const activeAttack = systemStatus?.active_attack;
  
  // Standard list of tags with sizes based on activation
  const tags = [
    { text: 'Bruteforce SSH', class: activeAttack === 'Lateral Movement' ? 'large' : 'small', color: activeAttack === 'Lateral Movement' ? 'var(--cyber-danger)' : 'var(--text-muted)' },
    { text: 'DDoS Flood', class: activeAttack === 'DDoS Flood' ? 'large' : 'small', color: activeAttack === 'DDoS Flood' ? 'var(--cyber-danger)' : 'var(--text-muted)' },
    { text: 'Client Side Exploit', class: 'medium', color: 'var(--text-muted)' },
    { text: 'Data Exfiltration', class: activeAttack === 'Data Exfiltration' ? 'large' : 'small', color: activeAttack === 'Data Exfiltration' ? 'var(--cyber-danger)' : 'var(--text-muted)' },
    { text: 'Known Vulnerability', class: 'medium', color: 'var(--cyber-warn)' },
    { text: 'Misc Activity', class: 'medium', color: 'var(--cyber-safe)' },
    { text: 'Tor Endpoint IOC', class: propagationRisks?.length > 0 ? 'medium' : 'small', color: propagationRisks?.length > 0 ? 'var(--cyber-warn)' : 'var(--text-muted)' },
    { text: 'Anomaly Detected', class: activeAttack ? 'medium' : 'small', color: activeAttack ? 'var(--cyber-warn)' : 'var(--text-muted)' },
    { text: 'Zeek Stream Log', class: 'small', color: 'var(--text-muted)' }
  ];

  return (
    <div className="siem-word-cloud">
      {tags.map((tag, idx) => (
        <span 
          key={idx} 
          className={`word-cloud-tag ${tag.class}`}
          style={{ color: tag.color }}
        >
          {tag.text}
        </span>
      ))}
    </div>
  );
};

/**
 * Kibana Alarm Subnets Heatmap Widget
 */
export const SiemHeatmap = ({ nodesData, onSelectSubnet }) => {
  const nodes = nodesData?.nodes || [];

  // Group nodes by network segments and evaluate their combined status
  const evaluateSegment = (segmentName) => {
    const segmentNodes = nodes.filter(n => n.data?.segment === segmentName);
    if (segmentNodes.length === 0) return { status: 'SAFE', label: 'Inbound' };
    
    // Check if any is infected
    const hasInfected = segmentNodes.some(n => n.data?.status === 'INFECTED');
    if (hasInfected) return { status: 'INFECTED', label: 'Intrusion Alert' };
    
    // Check if any is suspicious
    const hasSuspicious = segmentNodes.some(n => n.data?.status === 'SUSPICIOUS');
    if (hasSuspicious) return { status: 'SUSPICIOUS', label: 'Suspicious Flow' };
    
    return { status: 'SAFE', label: 'Operational' };
  };

  const segments = [
    { name: 'CCTV Segment', id: 'OT Subnet', cidr: '10.0.0.0/8', icon: <Video size={16} /> },
    { name: 'Core Mainframe', id: 'Core Mainframe', cidr: '10.8.100.0/24', icon: <Server size={16} /> },
    { name: 'IoT Segment', id: 'IoT Subnet', cidr: '192.168.1.0/24', icon: <Network size={16} /> }
  ];

  return (
    <div className="siem-heatmap-grid">
      {segments.map((seg, idx) => {
        const evaluation = evaluateSegment(seg.id);
        const riskLevel = evaluation.status === 'INFECTED' ? 'CRITICAL' : evaluation.status === 'SUSPICIOUS' ? 'HIGH' : 'LOW';
        const riskColor = evaluation.status === 'INFECTED' ? 'var(--cyber-danger)' : evaluation.status === 'SUSPICIOUS' ? 'var(--cyber-warn)' : 'var(--cyber-safe)';
        const riskBg = evaluation.status === 'INFECTED' ? 'rgba(255,59,59,0.1)' : evaluation.status === 'SUSPICIOUS' ? 'rgba(217,119,6,0.1)' : 'rgba(0,163,110,0.1)';

        return (
          <div 
            key={idx} 
            className={`heatmap-cell ${evaluation.status}`}
            onClick={() => onSelectSubnet && onSelectSubnet(seg.id)}
            title={`Click to view nodes in ${seg.name}`}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', marginBottom: 2 }}>
              {seg.icon}
              <span className="heatmap-cell-title">{seg.name}</span>
            </div>
            <div className="heatmap-cell-subnet">{seg.cidr}</div>
            <div 
              className="heatmap-cell-risk" 
              style={{ background: riskBg, color: riskColor, border: `1px solid ${riskColor}33` }}
            >
              {evaluation.label} ({riskLevel})
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * SIEM - Active Alarms Categories Donut Chart Widget
 */
export const SiemAlarmsDonut = ({ systemStatus }) => {
  const activeAttack = systemStatus?.active_attack;

  const getDonutData = () => {
    const base = [
      { name: 'Reconnaissance', value: 35, color: '#00bfff' },
      { name: 'Delivery & Attack', value: 20, color: 'var(--cyber-safe)' },
      { name: 'System Compromise', value: 15, color: 'var(--cyber-warn)' },
      { name: 'Lateral Movement', value: 10, color: '#ff7f50' },
      { name: 'Exfiltration', value: 5, color: 'var(--cyber-danger)' }
    ];

    if (activeAttack === 'DDoS Flood') {
      base[1].value = 120;
    } else if (activeAttack === 'Lateral Movement') {
      base[3].value = 95;
    } else if (activeAttack === 'Data Exfiltration') {
      base[4].value = 85;
      base[2].value = 50;
    }
    return base;
  };

  const data = getDonutData();

  return (
    <div style={{ width: '100%', height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '110px', height: '110px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={28}
              outerRadius={44}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                background: 'var(--bg-panel)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 6, 
                fontSize: '0.62rem', 
                color: 'var(--text-main)' 
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.55rem', marginLeft: 8, fontFamily: 'var(--font-mono)' }}>
        {data.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: item.color, display: 'inline-block' }}></span>
            <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{item.name.substring(0, 11)}: <strong>{item.value}</strong></span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * SIEM - Severity Level Distribution Bar Chart Widget
 */
export const SiemSeverityBar = ({ systemStatus }) => {
  const activeAttack = systemStatus?.active_attack;

  const getBarData = () => {
    const base = [
      { name: 'Low', count: 185, fill: 'var(--cyber-safe)' },
      { name: 'Medium', count: 68, fill: 'var(--cyber-accent)' },
      { name: 'High', count: 12, fill: 'var(--cyber-warn)' },
      { name: 'Critical', count: 0, fill: 'var(--cyber-danger)' }
    ];

    if (activeAttack) {
      base[3].count = 42;
      base[2].count = 85;
      base[1].count = 110;
    }
    return base;
  };

  const data = getBarData();

  return (
    <div style={{ width: '100%', height: 110 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 5, left: -32, bottom: 5 }}>
          <XAxis 
            dataKey="name" 
            tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }}
            axisLine={{ stroke: 'var(--border-color)' }}
            tickLine={false}
          />
          <YAxis 
            tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'rgba(0,0,0,0.03)' }}
            contentStyle={{ 
              background: 'var(--bg-panel)', 
              border: '1px solid var(--border-color)', 
              borderRadius: 6, 
              fontSize: '0.65rem', 
              color: 'var(--text-main)' 
            }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

/**
 * AeroGuard SIEM - Workflow Interactive Pipeline HUD Navigator
 * Matches the FRS/SRS architecture exactly:
 * Infrastructure -> Collection & Ingest -> AI/ML Engine -> Autonomous Defense
 */
export const SiemWorkflowPipeline = ({
  systemStatus,
  trafficMetrics,
  aiEvaluation,
  graphData,
  defenseLogs,
  activeStage,
  onStageChange
}) => {
  const activeAttack = systemStatus?.active_attack;
  const nodes = graphData?.nodes || [];

  // Stage 1: Infrastructure State & Severity
  const getInfraState = () => {
    if (nodes.some(n => n.data?.status === 'INFECTED')) return 'DANGER';
    if (nodes.some(n => n.data?.status === 'SUSPICIOUS')) return 'WARN';
    return 'SAFE';
  };
  const infraState = getInfraState();
  const onlineCount = nodes.filter(n => n.data?.status !== 'QUARANTINED').length;

  // Stage 2: Streaming & Ingestion Severity
  const getIngestState = () => {
    if (trafficMetrics.packet_rate > 1000) return 'DANGER';
    if (trafficMetrics.packet_rate > 300) return 'WARN';
    return 'SAFE';
  };
  const ingestState = getIngestState();

  // Stage 3: AI/ML Threat Engine Severity
  const getEngineState = () => {
    if (aiEvaluation.threat_score > 60) return 'DANGER';
    if (aiEvaluation.threat_score > 30) return 'WARN';
    return 'SAFE';
  };
  const engineState = getEngineState();

  // Stage 4: Autonomous Response Severity
  const getDefenseState = () => {
    if (systemStatus.active_threat_level === 'RED') return 'DANGER';
    if (systemStatus.active_threat_level === 'YELLOW') return 'WARN';
    return 'SAFE';
  };
  const defenseState = getDefenseState();

  // Custom arrow component for fluid animated flow
  const ArrowConnector = ({ isFlowing }) => (
    <div className={`pipeline-connector ${isFlowing ? 'flowing' : ''}`}>
      <svg className="pipeline-arrow-svg" viewBox="0 0 24 12">
        <path d="M 2,6 L 20,6 M 15,2 L 20,6 L 15,10" />
      </svg>
    </div>
  );

  return (
    <div className="pipeline-container">
      
      {/* CARD 1: Infrastructure */}
      <div 
        className={`pipeline-card ${infraState} ${activeStage === 'infra' ? 'active' : ''}`}
        onClick={() => onStageChange('infra')}
      >
        <div className="pipeline-card-header">
          <Laptop size={15} style={{ color: infraState === 'DANGER' ? 'var(--cyber-danger)' : infraState === 'WARN' ? 'var(--cyber-warn)' : 'var(--cyber-safe)' }} />
          <span className="pipeline-num">STAGE 01</span>
        </div>
        <div>
          <h4 className="pipeline-title">Airport Infrastructure</h4>
          <span className="pipeline-desc">CCTV, IoT, Core, Router nodes</span>
        </div>
        <div className="pipeline-metrics-row">
          <span className="pipeline-metric-pill">
            {onlineCount}/{nodes.length} Up
          </span>
          <span className="pipeline-metric-pill">
            {infraState === 'DANGER' ? 'Alert Active' : 'All Clear'}
          </span>
        </div>
      </div>

      <ArrowConnector isFlowing={trafficMetrics.packet_rate > 0} />

      {/* CARD 2: Data Collection & Ingestion (Live SOC Dashboard) */}
      <div 
        className={`pipeline-card ${ingestState} ${activeStage === 'ingest' ? 'active' : ''}`}
        onClick={() => onStageChange('ingest')}
      >
        <div className="pipeline-card-header">
          <Database size={15} style={{ color: ingestState === 'DANGER' ? 'var(--cyber-danger)' : ingestState === 'WARN' ? 'var(--cyber-warn)' : 'var(--cyber-accent)' }} />
          <span className="pipeline-num">STAGE 02</span>
        </div>
        <div>
          <h4 className="pipeline-title">Live Ingest & Influx</h4>
          <span className="pipeline-desc">Suricata, Zeek, Kafka, NetFlow</span>
        </div>
        <div className="pipeline-metrics-row">
          <span className="pipeline-metric-pill" style={{ color: 'var(--cyber-accent)' }}>
            <Activity size={10} style={{ animation: 'custom-pulse 1s infinite' }} /> {trafficMetrics.packet_rate} PPS
          </span>
          <span className="pipeline-metric-pill">
            Kafka: UP
          </span>
        </div>
      </div>

      <ArrowConnector isFlowing={trafficMetrics.packet_rate > 0} />

      {/* CARD 3: AI/ML Threat Engine */}
      <div 
        className={`pipeline-card ${engineState} ${activeStage === 'engine' ? 'active' : ''}`}
        onClick={() => onStageChange('engine')}
      >
        <div className="pipeline-card-header">
          <Brain size={15} style={{ color: engineState === 'DANGER' ? 'var(--cyber-danger)' : engineState === 'WARN' ? 'var(--cyber-warn)' : 'var(--cyber-accent)' }} />
          <span className="pipeline-num">STAGE 03</span>
        </div>
        <div>
          <h4 className="pipeline-title">AI/ML Threat Engine</h4>
          <span className="pipeline-desc">LSTM Anomaly & XGBoost Model</span>
        </div>
        <div className="pipeline-metrics-row">
          <span className="pipeline-metric-pill" style={{ color: engineState === 'DANGER' ? 'var(--cyber-danger)' : 'var(--text-main)' }}>
            Threat: {Math.round(aiEvaluation.threat_score)}%
          </span>
          <span className="pipeline-metric-pill" style={{ textTransform: 'capitalize' }}>
            {aiEvaluation.threat_type?.split(' ')[0]}
          </span>
        </div>
      </div>

      <ArrowConnector isFlowing={trafficMetrics.packet_rate > 0 && aiEvaluation.threat_score > 20} />

      {/* CARD 4: FastAPI & Autonomous Defense */}
      <div 
        className={`pipeline-card ${defenseState} ${activeStage === 'defense' ? 'active' : ''}`}
        onClick={() => onStageChange('defense')}
      >
        <div className="pipeline-card-header">
          <ShieldCheck size={15} style={{ color: defenseState === 'DANGER' ? 'var(--cyber-danger)' : defenseState === 'WARN' ? 'var(--cyber-warn)' : 'var(--cyber-safe)' }} />
          <span className="pipeline-num">STAGE 04</span>
        </div>
        <div>
          <h4 className="pipeline-title">FastAPI Response Core</h4>
          <span className="pipeline-desc">Digital Twin, Playbooks, Blocklists</span>
        </div>
        <div className="pipeline-metrics-row">
          <span className="pipeline-metric-pill" style={{ color: defenseState === 'DANGER' ? 'var(--cyber-danger)' : 'var(--cyber-safe)', fontWeight: 800 }}>
            {systemStatus.active_threat_level} ALERT
          </span>
          <span className="pipeline-metric-pill">
            {defenseLogs.filter(l => l.action_type === 'QUARANTINE').length} Isolated
          </span>
        </div>
      </div>

    </div>
  );
};

/**
 * ==========================================================================
 * NEW: HIGH-FIDELITY "SOC AS-A-SERVICE" WIDGETS
 * ==========================================================================
 */

/**
 * 1. SOC MONITORING SUMMARY - Horizontal Stage Flow
 * Matches user's screenshot stage icons, dotted connections and layout.
 */
export const SocMonitoringSummaryHUD = ({
  onlineCount = 10,
  monitoredEndpoints = 2600,
  monitoredUsers = 2600,
  processedLogs = 166600,
  securityEvents = 160,
  triagedAlerts = 23,
  escalatedAlerts = 12,
  activeStage = 'overview',
  onStageChange
}) => {
  // Helpers to format numbers like 2.6K, 166.6K
  const formatNum = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace('.0', '') + 'K';
    }
    return num;
  };

  const stages = [
    { 
      id: 'infra', 
      label: 'Monitored Assets', 
      value: onlineCount, 
      icon: <Layers size={18} style={{ color: 'var(--cyber-accent)' }} />,
      subValues: [
        { label: 'Devs', value: onlineCount },
        { label: 'Endpts', value: formatNum(monitoredEndpoints) },
        { label: 'Users', value: formatNum(monitoredUsers) }
      ]
    },
    { 
      id: 'ingest', 
      label: 'Processed Logs', 
      value: formatNum(processedLogs), 
      icon: <FileText size={18} style={{ color: '#2ecc71' }} /> 
    },
    { 
      id: 'engine', 
      label: 'Security Event', 
      value: securityEvents, 
      icon: <Activity size={18} style={{ color: '#f1c40f' }} /> 
    },
    { 
      id: 'triage', 
      label: 'Triaged Alerts', 
      value: triagedAlerts, 
      icon: <LayoutGrid size={18} style={{ color: '#ff7f50' }} /> 
    },
    { 
      id: 'defense', 
      label: 'Escalated Alerts', 
      value: escalatedAlerts, 
      icon: <AlertTriangle size={18} className={escalatedAlerts > 0 ? 'pulse-animation' : ''} style={{ color: 'var(--cyber-danger)' }} />,
      isCritical: true 
    }
  ];

  return (
    <div className="soc-hud-summary">
      {stages.map((stg, idx) => (
        <React.Fragment key={stg.id}>
          <div 
            className={`soc-hud-stage-item ${activeStage === stg.id ? 'active' : ''}`}
            onClick={() => onStageChange && onStageChange(stg.id)}
          >
            <div className="soc-hud-stage-icon-box" style={{
              borderColor: activeStage === stg.id ? 'var(--cyber-accent)' : stg.isCritical ? 'rgba(231, 76, 60, 0.4)' : 'var(--border-color)',
              background: stg.isCritical ? 'rgba(231, 76, 60, 0.05)' : 'rgba(255, 255, 255, 0.02)'
            }}>
              {stg.icon}
            </div>
            <span className="soc-hud-value" style={{ color: stg.isCritical ? 'var(--cyber-danger)' : 'var(--text-main)' }}>
              {stg.value}
            </span>
            <span className="soc-hud-label">{stg.label}</span>
            {stg.subValues && (
              <div style={{ 
                display: 'flex', 
                gap: 6, 
                fontSize: '0.52rem', 
                color: 'var(--text-muted)', 
                marginTop: 4, 
                borderTop: '1px solid var(--border-color)', 
                paddingTop: 4, 
                justifyContent: 'center' 
              }}>
                {stg.subValues.map((sv, sidx) => (
                  <span key={sidx} style={{ whiteSpace: 'nowrap' }}>
                    <strong style={{ color: 'var(--text-main)' }}>{sv.value}</strong> {sv.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Dotted connector */}
          {idx < stages.length - 1 && (
            <div className={`soc-hud-dotted-connector ${activeStage === stg.id ? 'active' : ''}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

/**
 * 2. ALERTS BY SEVERITY - Donut Chart
 */
export const AlertsBySeverityDonut = ({ defenseLogs = [] }) => {
  const highCount = Math.max(2, defenseLogs.filter(l => l.action_type === 'QUARANTINE').length);
  const medCount = 4;
  const lowCount = 6;
  const total = highCount + medCount + lowCount;

  const data = [
    { name: 'Low', value: lowCount, color: '#00bfff' },
    { name: 'Medium', value: medCount, color: '#f1c40f' },
    { name: 'High', value: highCount, color: '#ff7f50' }
  ];

  return (
    <div className="siem-panel hud-panel" style={{ height: '220px' }}>
      <div className="panel-header">
        <h4 className="panel-title">ALERTS BY SEVERITY</h4>
        <button className="soc-status-btn new" style={{ fontSize: '0.55rem', padding: '1px 5px' }}>See details</button>
      </div>
      
      <div className="donut-chart-container" style={{ flex: 1, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ position: 'relative', width: '110px', height: '110px' }}>
          <div style={{ width: '100%', height: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={44}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {data.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ 
                    background: 'var(--bg-panel)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 4, 
                    fontSize: '0.65rem',
                    color: 'var(--text-main)' 
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="donut-center-label">
            <span className="donut-center-value" style={{ fontSize: '1.2rem' }}>{total}</span>
            <span className="donut-center-text" style={{ fontSize: '0.52rem' }}>Alerts</span>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.62rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff7f50', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>High: {highCount}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f1c40f', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Med: {medCount}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#00bfff', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Low: {lowCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 3. ALERTS BY STATUS - Donut Chart
 */
export const AlertsByStatusDonut = ({ defenseLogs = [] }) => {
  const resolvedCount = Math.max(3, defenseLogs.filter(l => l.action_type === 'RESTORE').length);
  const triagedCount = 2;
  const newCount = 5;
  const total = resolvedCount + triagedCount + newCount;

  const data = [
    { name: 'New', value: newCount, color: '#e74c3c' },
    { name: 'Investigating', value: triagedCount, color: '#00bfff' },
    { name: 'Mitigated', value: resolvedCount, color: '#2ecc71' }
  ];

  return (
    <div className="siem-panel hud-panel" style={{ height: '220px' }}>
      <div className="panel-header">
        <h4 className="panel-title">ALERTS BY STATUS</h4>
        <button className="soc-status-btn new" style={{ fontSize: '0.55rem', padding: '1px 5px' }}>See details</button>
      </div>

      <div className="donut-chart-container" style={{ flex: 1, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ position: 'relative', width: '110px', height: '110px' }}>
          <div style={{ width: '100%', height: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={44}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {data.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ 
                    background: 'var(--bg-panel)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 4, 
                    fontSize: '0.65rem',
                    color: 'var(--text-main)' 
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="donut-center-label">
            <span className="donut-center-value" style={{ fontSize: '1.2rem' }}>{total}</span>
            <span className="donut-center-text" style={{ fontSize: '0.52rem' }}>Alerts</span>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.62rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#e74c3c', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>New: {newCount}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#00bfff', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Triaged: {triagedCount}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2ecc71', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Mitigated: {resolvedCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 4. ALERTS BY SLA - Donut Chart
 */
export const AlertsBySlaDonut = ({ defenseLogs = [] }) => {
  const breachCount = defenseLogs.filter(l => l.action_type === 'QUARANTINE' && !l.mitigated).length;
  const safeCount = 12 - breachCount;

  const data = [
    { name: 'Within SLA', value: safeCount, color: '#2ecc71' },
    { name: 'Breached SLA', value: breachCount, color: '#e74c3c' }
  ];

  return (
    <div className="siem-panel hud-panel" style={{ height: '220px' }}>
      <div className="panel-header">
        <h4 className="panel-title">ALERTS BY SLA</h4>
        <button className="soc-status-btn new" style={{ fontSize: '0.55rem', padding: '1px 5px' }}>See details</button>
      </div>

      <div className="donut-chart-container" style={{ flex: 1, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ position: 'relative', width: '110px', height: '110px' }}>
          <div style={{ width: '100%', height: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={44}
                  paddingAngle={1}
                  dataKey="value"
                >
                  {data.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ 
                    background: 'var(--bg-panel)', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 4, 
                    fontSize: '0.65rem',
                    color: 'var(--text-main)' 
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="donut-center-label">
            <span className="donut-center-value" style={{ fontSize: '1.2rem' }}>12</span>
            <span className="donut-center-text" style={{ fontSize: '0.52rem' }}>Alerts</span>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.62rem', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2ecc71', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>In SLA: {safeCount}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#e74c3c', display: 'inline-block' }}></span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Breached: {breachCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 5. OPEN ALERTS BY CATEGORY - Horizontal Bar Chart
 */
export const OpenAlertsByCategory = ({ systemStatus }) => {
  const activeAttack = systemStatus?.active_attack;

  const data = [
    { name: 'Risky Domain/URL', value: activeAttack === 'Data Exfiltration' ? 5 : 3, fill: '#8884d8' },
    { name: 'Malware', value: activeAttack === 'Lateral Movement' ? 4 : 2, fill: '#ff7f50' },
    { name: 'Data Leak', value: activeAttack === 'Data Exfiltration' ? 3 : 1, fill: '#e74c3c' },
    { name: 'Botnet', value: activeAttack === 'DDoS Flood' ? 4 : 1, fill: '#f1c40f' },
    { name: 'PUP', value: 1, fill: '#2ecc71' },
    { name: 'Recon', value: activeAttack ? 3 : 1, fill: '#00bfff' }
  ];

  return (
    <div className="siem-panel hud-panel" style={{ height: '220px' }}>
      <div className="panel-header">
        <h4 className="panel-title">OPEN ALERTS BY CATEGORY</h4>
        <button className="soc-status-btn new" style={{ fontSize: '0.55rem', padding: '1px 5px' }}>See details</button>
      </div>

      <div style={{ flex: 1, width: '100%', height: '100%', minHeight: '140px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 10, left: 15, bottom: 5 }}
          >
            <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }} axisLine={false} tickLine={false} />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fill: 'var(--text-main)', fontSize: '0.62rem', fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip
              contentStyle={{ 
                background: 'var(--bg-panel)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 4, 
                fontSize: '0.65rem',
                color: 'var(--text-main)' 
              }}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={8} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

/**
 * 6. AVERAGE LOG RATE (per second) - Area Chart
 */
export const AverageLogRate = ({ trafficMetrics }) => {
  const currentRate = trafficMetrics?.packet_rate || 0;

  // Emulated values based on time
  const data = [
    { date: '10/10', rate: 1.2 },
    { date: '10/22', rate: 3.8 },
    { date: '10/29', rate: 2.1 },
    { date: '10/30', rate: 2.9 },
    { date: '10/31', rate: currentRate > 0 ? (currentRate / 500) + 1.5 : 1.8 }
  ];

  return (
    <div className="siem-panel hud-panel" style={{ flex: 1 }}>
      <div className="panel-header">
        <h4 className="panel-title">AVERAGE LOG RATE (per second)</h4>
      </div>
      <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--cyber-accent)" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="var(--cyber-accent)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }} axisLine={false} tickLine={false} unit="M" />
            <Tooltip
              contentStyle={{ 
                background: 'var(--bg-panel)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 4, 
                fontSize: '0.65rem',
                color: 'var(--text-main)' 
              }}
            />
            <Area type="monotone" dataKey="rate" stroke="var(--cyber-accent)" strokeWidth={2} fillOpacity={1} fill="url(#colorRate)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

/**
 * 7. LOG COLLECTION BREAKDOWN - Stacked Bar Chart
 */
export const LogCollectionBreakdown = () => {
  const data = [
    { date: '10/10', FGT_Events: 4.2, FGT_Traffic: 5.1, FGT_UTM: 3.2, FCT: 1.5, FWB: 2.1 },
    { date: '10/22', FGT_Events: 7.1, FGT_Traffic: 8.4, FGT_UTM: 4.8, FCT: 2.2, FWB: 3.5 },
    { date: '10/29', FGT_Events: 6.8, FGT_Traffic: 7.2, FGT_UTM: 5.1, FCT: 1.8, FWB: 2.9 },
    { date: '10/30', FGT_Events: 5.5, FGT_Traffic: 6.1, FGT_UTM: 3.9, FCT: 1.2, FWB: 2.0 },
    { date: '10/31', FGT_Events: 5.2, FGT_Traffic: 5.8, FGT_UTM: 4.2, FCT: 1.4, FWB: 2.2 }
  ];

  return (
    <div className="siem-panel hud-panel" style={{ flex: 1.1 }}>
      <div className="panel-header">
        <h4 className="panel-title">LOG COLLECTION BREAKDOWN</h4>
      </div>
      
      {/* Dynamic Legend */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', fontSize: '0.55rem', color: 'var(--text-muted)', marginBottom: 6, padding: '0 4px', fontFamily: 'var(--font-sans)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <span style={{ width: 6, height: 6, background: '#f1c40f', display: 'inline-block', borderRadius: 1 }}></span>
          <span>FGT Events</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <span style={{ width: 6, height: 6, background: '#00bfff', display: 'inline-block', borderRadius: 1 }}></span>
          <span>FGT Traffic</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <span style={{ width: 6, height: 6, background: '#2ecc71', display: 'inline-block', borderRadius: 1 }}></span>
          <span>FGT UTM</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <span style={{ width: 6, height: 6, background: '#3498db', display: 'inline-block', borderRadius: 1 }}></span>
          <span>FortiClient</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <span style={{ width: 6, height: 6, background: '#16a085', display: 'inline-block', borderRadius: 1 }}></span>
          <span>FortiWeb</span>
        </div>
      </div>

      <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }} axisLine={false} tickLine={false} unit="M" />
            <Tooltip
              contentStyle={{ 
                background: 'var(--bg-panel)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 4, 
                fontSize: '0.65rem',
                color: 'var(--text-main)' 
              }}
            />
            <Bar dataKey="FGT_Events" stackId="a" fill="#f1c40f" />
            <Bar dataKey="FGT_Traffic" stackId="a" fill="#00bfff" />
            <Bar dataKey="FGT_UTM" stackId="a" fill="#2ecc71" />
            <Bar dataKey="FCT" stackId="a" fill="#3498db" />
            <Bar dataKey="FWB" stackId="a" fill="#16a085" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

/**
 * 8. THREAT DETECTION TREND - Triple Line Chart
 */
export const ThreatDetectionTrend = ({ systemStatus }) => {
  const activeAttack = systemStatus?.active_attack;

  const data = [
    { date: '10/10', Security_Event: 45, Triaged_Alerts: 25, Escalated_Alerts: 10 },
    { date: '10/22', Security_Event: 38, Triaged_Alerts: 20, Escalated_Alerts: 8 },
    { date: '10/29', Security_Event: 24, Triaged_Alerts: 15, Escalated_Alerts: 5 },
    { date: '10/30', Security_Event: 28, Triaged_Alerts: 18, Escalated_Alerts: 6 },
    { date: '10/31', Security_Event: activeAttack ? 58 : 22, Triaged_Alerts: activeAttack ? 35 : 12, Escalated_Alerts: activeAttack ? 19 : 4 }
  ];

  return (
    <div className="siem-panel hud-panel" style={{ flex: 1 }}>
      <div className="panel-header">
        <h4 className="panel-title">THREAT DETECTION TREND</h4>
      </div>

      {/* Dynamic Legend */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', fontSize: '0.58rem', color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'var(--font-sans)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 2, background: '#f1c40f', display: 'inline-block' }}></span>
          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Events</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 2, background: '#ff7f50', display: 'inline-block' }}></span>
          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Triaged</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 2, background: '#e74c3c', display: 'inline-block' }}></span>
          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Escalated</span>
        </div>
      </div>

      <div style={{ flex: 1, width: '100%', minHeight: '130px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: '0.62rem' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ 
                background: 'var(--bg-panel)', 
                border: '1px solid var(--border-color)', 
                borderRadius: 4, 
                fontSize: '0.65rem',
                color: 'var(--text-main)' 
              }}
            />
            <Line type="monotone" dataKey="Security_Event" stroke="#f1c40f" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="Triaged_Alerts" stroke="#ff7f50" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="Escalated_Alerts" stroke="#e74c3c" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

