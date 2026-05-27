import React, { useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap 
} from 'reactflow';
import 'reactflow/dist/style.css';
import CustomNode from './CustomNode';

const DigitalTwin = ({ graphData, onQuarantine, onRestore, onSelectNode }) => {
  const { nodes, edges } = graphData;

  // Custom node types definitions
  const nodeTypes = useMemo(() => ({ customNode: CustomNode }), []);

  // Selection handlers when nodes are clicked
  const onNodeClick = (event, node) => {
    console.log(`Topology Selected: ${node.data?.label} (${node.data?.ip})`);
    if (onSelectNode) {
      onSelectNode(node);
    }
  };

  // Enhance edges dynamically to draw beautiful neon flows matching safe vs compromised routes
  const enhancedEdges = useMemo(() => {
    return edges.map(edge => {
      const isRed = edge.style?.stroke?.includes('danger') || edge.style?.stroke?.includes('#e11d48') || edge.style?.stroke?.includes('RED');
      
      return {
        ...edge,
        animated: true,
        style: {
          ...edge.style,
          stroke: isRed ? 'var(--cyber-danger)' : 'var(--cyber-accent)',
          strokeWidth: isRed ? 3 : 2,
          filter: isRed ? 'drop-shadow(0 0 5px var(--cyber-danger))' : 'drop-shadow(0 0 3px var(--cyber-accent))'
        }
      };
    });
  }, [edges]);

  return (
    <div className="digital-twin-container">
      {/* Visual cyber scanner lines */}
      <div className="crt-scanlines"></div>
      
      <ReactFlow
        nodes={nodes}
        edges={enhancedEdges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        fitView
        attributionPosition="bottom-right"
        style={{ width: '100%', height: '100%' }}
      >
        <Background color="var(--border-color)" gap={16} size={1} />
        <Controls 
          style={{ 
            background: 'var(--bg-panel)', 
            border: '1px solid var(--border-color)', 
            borderRadius: 4,
            buttonColor: 'var(--cyber-accent)' 
          }} 
        />
        <MiniMap 
          nodeColor={(node) => {
            switch (node.data?.status) {
              case 'INFECTED': return 'var(--cyber-danger)';
              case 'SUSPICIOUS': return 'var(--cyber-warn)';
              case 'SAFE': return 'var(--cyber-safe)';
              case 'QUARANTINED': return 'var(--cyber-inactive)';
              default: return 'var(--border-color)';
            }
          }}
          maskColor="rgba(29, 38, 54, 0.08)"
          style={{ 
            background: 'var(--bg-panel)', 
            border: '1px solid var(--border-color)', 
            borderRadius: 4 
          }}
        />
      </ReactFlow>

      {/* 🔌 SOC INGESTION & CYTOSCAPE ARCHITECTURE PIPELINE HUD */}
      <div 
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          background: 'rgba(22, 27, 38, 0.95)',
          border: '1px solid var(--border-color)',
          borderRadius: 6,
          padding: '12px 14px',
          width: 310,
          zIndex: 4,
          fontFamily: 'var(--font-sans)',
          boxShadow: 'var(--shadow-md)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          borderLeft: '4px solid var(--cyber-accent)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: 6 }}>
          <strong style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-main)', letterSpacing: 0.5, display: 'flex', alignItems: 'center', gap: 6 }}>
            🔌 SOC Ingestion Pipeline
          </strong>
          <span style={{ fontSize: '0.58rem', color: 'var(--cyber-safe)', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
            <span style={{ width: 6, height: 6, background: 'var(--cyber-safe)', borderRadius: '50%', display: 'inline-block', animation: 'custom-pulse 1s infinite' }}></span>
            ACTIVE
          </span>
        </div>

        {/* Pipeline Steps with real-time status indicators */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.62rem' }}>
          {/* Step 1: Sensors */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>1. Sensors (Suricata, Zeek, Syslog)</span>
            <span style={{ color: 'var(--cyber-safe)', fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '0.58rem' }}>INGESTING</span>
          </div>
          <div style={{ color: 'var(--cyber-accent)', margin: '-2px 0 0 10px', fontSize: '0.6rem', height: 10 }}>↓</div>

          {/* Step 2: Fluent Bit */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>2. Fluent Bit Log Forwarder</span>
            <span style={{ color: 'var(--cyber-safe)', fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '0.58rem' }}>FORWARDING</span>
          </div>
          <div style={{ color: 'var(--cyber-accent)', margin: '-2px 0 0 10px', fontSize: '0.6rem', height: 10 }}>↓</div>

          {/* Step 3: Kafka */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>3. Kafka Stream Brokers</span>
            <span style={{ color: 'var(--cyber-safe)', fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '0.58rem' }}>LAG: 0ms</span>
          </div>
          <div style={{ color: 'var(--cyber-accent)', margin: '-2px 0 0 10px', fontSize: '0.6rem', height: 10 }}>↓</div>

          {/* Step 4: Twin Processing Engine */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>4. Twin Processing Engine</span>
            <span style={{ color: 'var(--cyber-safe)', fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '0.58rem' }}>PROCESSING</span>
          </div>
          <div style={{ color: 'var(--cyber-accent)', margin: '-2px 0 0 10px', fontSize: '0.6rem', height: 10 }}>↓</div>

          {/* Step 5: Neo4j Graph DB */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>5. Graph Database (Neo4j)</span>
            <span style={{ color: 'var(--cyber-safe)', fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '0.58rem' }}>SYNC: OK</span>
          </div>
          <div style={{ color: 'var(--cyber-accent)', margin: '-2px 0 0 10px', fontSize: '0.6rem', height: 10 }}>↓</div>

          {/* Step 6: Real-Time State Engine */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>6. Real-Time State Engine</span>
            <span style={{ color: 'var(--cyber-safe)', fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: '0.58rem' }}>SYNCHRONIZED</span>
          </div>
          <div style={{ color: 'var(--cyber-accent)', margin: '-2px 0 0 10px', fontSize: '0.6rem', height: 10 }}>↓</div>

          {/* Step 7: React Cytoscape/Three */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2, background: 'rgba(0, 191, 255, 0.04)', padding: '3px 6px', borderRadius: 4, border: '1px solid rgba(0, 191, 255, 0.1)' }}>
            <span style={{ color: 'var(--cyber-accent)', fontWeight: 700 }}>7. Digital Twin UI (Cytoscape)</span>
            <span style={{ color: 'var(--cyber-safe)', fontWeight: 900, fontFamily: 'var(--font-mono)', fontSize: '0.58rem' }}>ACTIVE RENDER</span>
          </div>
        </div>
      </div>

      {/* Floating Network Legend */}
      <div 
        style={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-main)',
          padding: '6px 10px',
          borderRadius: 4,
          fontSize: '0.62rem',
          display: 'flex',
          gap: 10,
          zIndex: 4,
          fontFamily: 'var(--font-mono)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, background: 'var(--cyber-safe)', borderRadius: '50%' }}></span> SAFE
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, background: 'var(--cyber-warn)', borderRadius: '50%' }}></span> SUSPICIOUS
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, background: 'var(--cyber-danger)', borderRadius: '50%', boxShadow: '0 0 6px var(--cyber-danger)' }}></span> ATTACK TARGET
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 8, height: 8, background: 'var(--cyber-inactive)', borderRadius: '50%' }}></span> QUARANTINED
        </span>
      </div>
    </div>
  );
};

export default DigitalTwin;
