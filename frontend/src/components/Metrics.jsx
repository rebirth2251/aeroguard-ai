import React, { useState, useEffect } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Activity, Radio, HardDrive } from 'lucide-react';

const Metrics = ({ trafficMetrics }) => {
  const { packet_rate, byte_rate, tcp_ratio, udp_ratio, icmp_ratio } = trafficMetrics;
  
  // State for rolling throughput history chart
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setHistory((prev) => {
      const next = [...prev, { time: now, rate: packet_rate }];
      // Keep last 15 ticks
      if (next.length > 15) {
        next.shift();
      }
      return next;
    });
  }, [packet_rate]);

  // Conversion helper for bandwidth
  const formatBandwidth = (bytesPerSec) => {
    if (bytesPerSec > 1024 * 1024) {
      return `${(bytesPerSec / (1024 * 1024)).toFixed(1)} MB/s`;
    }
    return `${(bytesPerSec / 1024).toFixed(1)} KB/s`;
  };

  return (
    <div className="siem-panel hud-panel">
      <h3 className="panel-title" style={{ color: 'var(--text-primary)' }}>
        <Activity size={16} color="var(--cyber-accent)" /> Network Telemetry Monitor
      </h3>

      {/* Grid of quick counters */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
          marginBottom: 12
        }}
      >
        <div 
          style={{
            background: 'rgba(15, 23, 42, 0.02)',
            border: '1px solid rgba(15, 23, 42, 0.04)',
            borderRadius: 6,
            padding: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Radio size={16} color="var(--cyber-accent)" />
          <div>
            <div style={{ fontSize: '0.55rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Packet Rate</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, fontFamily: 'Share Tech Mono, monospace', color: 'var(--text-primary)' }}>
              {packet_rate} p/s
            </div>
          </div>
        </div>

        <div 
          style={{
            background: 'rgba(15, 23, 42, 0.02)',
            border: '1px solid rgba(15, 23, 42, 0.04)',
            borderRadius: 6,
            padding: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <HardDrive size={16} color="var(--cyber-accent)" />
          <div>
            <div style={{ fontSize: '0.55rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Bandwidth</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, fontFamily: 'Share Tech Mono, monospace', color: 'var(--text-primary)' }}>
              {formatBandwidth(byte_rate)}
            </div>
          </div>
        </div>
      </div>

      {/* Live Recharts Throughput Graph */}
      <div style={{ width: '100%', height: 120, marginBottom: 12 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history}>
            <defs>
              <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--cyber-accent)" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="var(--cyber-accent)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="time" hide />
            <YAxis hide domain={[0, 'auto']} />
            <Tooltip 
              contentStyle={{ background: '#ffffff', border: '1px solid rgba(15,23,42,0.08)', borderRadius: 6, fontSize: '0.65rem', color: 'var(--text-primary)' }} 
              labelStyle={{ color: 'var(--text-secondary)' }}
            />
            <Area 
              type="monotone" 
              dataKey="rate" 
              stroke="var(--cyber-accent)" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorRate)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Protocol distributions */}
      <div>
        <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>
          Protocol Ingestion Ratio
        </div>
        
        <div style={{ display: 'flex', height: 6, borderRadius: 3, overflow: 'hidden', background: '#cbd5e1', marginBottom: 8 }}>
          <div style={{ width: `${(tcp_ratio || 0) * 100}%`, background: 'var(--cyber-accent)' }} title={`TCP: ${((tcp_ratio || 0)*100).toFixed(1)}%`}></div>
          <div style={{ width: `${(udp_ratio || 0) * 100}%`, background: 'var(--cyber-safe)' }} title={`UDP: ${((udp_ratio || 0)*100).toFixed(1)}%`}></div>
          <div style={{ width: `${(icmp_ratio || 0) * 100}%`, background: 'var(--cyber-warn)' }} title={`ICMP: ${((icmp_ratio || 0)*100).toFixed(1)}%`}></div>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', fontFamily: 'Share Tech Mono, monospace', color: 'var(--text-secondary)' }}>
          <span style={{ color: 'var(--cyber-accent)', fontWeight: 700 }}>TCP: {((tcp_ratio || 0)*100).toFixed(0)}%</span>
          <span style={{ color: 'var(--cyber-safe)', fontWeight: 700 }}>UDP: {((udp_ratio || 0)*100).toFixed(0)}%</span>
          <span style={{ color: 'var(--cyber-warn)', fontWeight: 700 }}>ICMP: {((icmp_ratio || 0)*100).toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
};

export default Metrics;
