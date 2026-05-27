import React, { useState } from 'react';
import { 
  Wrench, Activity, AlertTriangle, CheckCircle, Clock, 
  UserCheck, Shield, ChevronRight, Check, X, ShieldAlert
} from 'lucide-react';

const ServiceRequestsView = () => {
  // Mock ticketing database
  const [tickets, setTickets] = useState([
    {
      id: 'SR-2026-9041',
      title: 'Bypass Quarantine for Passenger Database Server',
      requestedBy: 'Amit (DB Admin)',
      category: 'Network Policy Change',
      priority: 'HIGH',
      slaMinutes: 12,
      status: 'PENDING_APPROVAL',
      details: 'Temporarily whitelist Passenger DB Server (192.168.1.100) from automated threat quarantines during scheduled index rebuilds.'
    },
    {
      id: 'SR-2026-9039',
      title: 'Enable Suricata Rule 20293 for CCTV Subnet',
      requestedBy: 'Maheswar (Lead Security)',
      category: 'IDS Configuration',
      priority: 'MEDIUM',
      slaMinutes: 45,
      status: 'APPROVED',
      details: 'Update IDS signatures to catch latest SNMP brute force templates on CCTV camera subnets.'
    },
    {
      id: 'SR-2026-9035',
      title: 'Provision SNMP Access for Gateway Router 01',
      requestedBy: 'Rahul (NetOps)',
      category: 'Access Request',
      priority: 'LOW',
      slaMinutes: 120,
      status: 'RESOLVED',
      details: 'Allow read-only SNMP queries from central network monitoring station to Router Gateway.'
    },
    {
      id: 'SR-2026-9031',
      title: 'Disable Port 23 (Telnet) on IoT Gateway 02',
      requestedBy: 'AeroGuard AI Bot',
      category: 'Vulnerability Mitigation',
      priority: 'CRITICAL',
      slaMinutes: 5,
      status: 'RESOLVED',
      details: 'Automatically triggered request by AI Engine due to detected Telnet plaintext credentials.'
    }
  ]);

  const [notification, setNotification] = useState('');

  const handleAction = (ticketId, action) => {
    setTickets(prev => 
      prev.map(t => {
        if (t.id === ticketId) {
          return { ...t, status: action === 'approve' ? 'APPROVED' : 'DENIED' };
        }
        return t;
      })
    );

    if (action === 'approve') {
      setNotification(`✅ Ticket ${ticketId} approved. Temporary bypass policy deployed to FastAPI Core.`);
    } else {
      setNotification(`❌ Ticket ${ticketId} rejected. Security policy remains strictly enforced.`);
    }

    setTimeout(() => {
      setNotification('');
    }, 4000);
  };

  const getPriorityColor = (prio) => {
    switch (prio) {
      case 'CRITICAL': return 'var(--cyber-danger)';
      case 'HIGH': return '#ff7f50';
      case 'MEDIUM': return 'var(--cyber-warn)';
      default: return '#00bfff';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING_APPROVAL':
        return <span className="soc-status-btn investigating" style={{ fontSize: '0.6rem' }}>PENDING OPERATOR</span>;
      case 'APPROVED':
        return <span className="soc-status-btn new" style={{ fontSize: '0.6rem', color: '#00bfff', borderColor: 'rgba(0,191,255,0.2)', background: 'rgba(0,191,255,0.08)' }}>APPROVED</span>;
      case 'RESOLVED':
        return <span className="soc-status-btn mitigated" style={{ fontSize: '0.6rem' }}>RESOLVED</span>;
      case 'DENIED':
        return <span className="soc-status-btn " style={{ fontSize: '0.6rem', color: 'var(--cyber-danger)', borderColor: 'rgba(231,76,60,0.2)', background: 'rgba(231,76,60,0.08)' }}>DENIED</span>;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', overflowY: 'auto', paddingBottom: 24 }}>
      
      {/* Breadcrumbs */}
      <div className="soc-breadcrumbs">
        <span>🏠</span>
        <span>&gt;</span>
        <span>SOC Operations</span>
        <span>&gt;</span>
        <span className="active">Service Requests Board</span>
      </div>

      <div className="stage-focus-title">
        <Wrench size={20} color="var(--cyber-accent)" /> 
        SOC // Ticket Desk & Inbound Service Requests
      </div>
      
      <div className="stage-focus-banner">
        Audit network policy change requests, provision whitelists, and manage active service tickets submitted by airport systems administrators and automated AI compliance bots.
      </div>

      {/* SLA Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <div className="siem-panel hud-panel" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 16, padding: '12px 20px' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(0, 191, 255, 0.08)', color: 'var(--cyber-accent)', display: 'flex', alignItems: 'center', justifyCentert: 'center', flexShrink: 0 }}>
            <Activity size={18} style={{ margin: 'auto' }} />
          </div>
          <div>
            <span className="c-bar-title" style={{ fontSize: '0.58rem' }}>OPEN REQUESTS</span>
            <span className="c-bar-value" style={{ fontSize: '1.2rem' }}>{tickets.filter(t => t.status === 'PENDING_APPROVAL').length} Tickets</span>
          </div>
        </div>

        <div className="siem-panel hud-panel" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 16, padding: '12px 20px' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(46, 204, 113, 0.08)', color: 'var(--cyber-safe)', display: 'flex', alignItems: 'center', justifyCentert: 'center', flexShrink: 0 }}>
            <Clock size={18} style={{ margin: 'auto' }} />
          </div>
          <div>
            <span className="c-bar-title" style={{ fontSize: '0.58rem' }}>SLA RESOLUTION INDEX</span>
            <span className="c-bar-value" style={{ fontSize: '1.2rem', color: 'var(--cyber-safe)' }}>98.2% WITHIN SLA</span>
          </div>
        </div>

        <div className="siem-panel hud-panel" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 16, padding: '12px 20px' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(241, 196, 15, 0.08)', color: 'var(--cyber-warn)', display: 'flex', alignItems: 'center', justifyCentert: 'center', flexShrink: 0 }}>
            <UserCheck size={18} style={{ margin: 'auto' }} />
          </div>
          <div>
            <span className="c-bar-title" style={{ fontSize: '0.58rem' }}>MEAN TIME TO RESOLVE</span>
            <span className="c-bar-value" style={{ fontSize: '1.2rem' }}>14.5 Minutes</span>
          </div>
        </div>
      </div>

      {/* Global Notification Toast */}
      {notification && (
        <div style={{
          background: 'var(--bg-panel)',
          border: '1.5px solid var(--cyber-accent)',
          borderRadius: 6,
          padding: '12px 16px',
          fontSize: '0.75rem',
          color: 'var(--text-main)',
          fontFamily: 'var(--font-sans)',
          fontWeight: 600,
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          animation: 'slide-in-right 0.3s ease-out'
        }}>
          <ShieldAlert size={16} color="var(--cyber-accent)" />
          {notification}
        </div>
      )}

      {/* Inbound Ticket List Panel */}
      <div className="siem-panel hud-panel" style={{ flex: 1 }}>
        <div className="panel-header">
          <h4 className="panel-title">Inbound Tickets & Network Policy Requests</h4>
          <span className="pipeline-num">{tickets.length} Registered SRs</span>
        </div>

        <div className="siem-table-container">
          <table className="siem-table" style={{ fontSize: '0.72rem' }}>
            <thead>
              <tr>
                <th style={{ width: 100 }}>SR ID</th>
                <th>Request Summary</th>
                <th>Requested By</th>
                <th>Category</th>
                <th style={{ width: 80 }}>Priority</th>
                <th style={{ width: 110 }}>Workflow Status</th>
                <th style={{ width: 140, textAlign: 'center' }}>Operator Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{t.id}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <strong style={{ color: 'var(--text-main)', fontSize: '0.75rem' }}>{t.title}</strong>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', lineHeight: 1.3 }}>{t.details}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{t.requestedBy}</td>
                  <td>{t.category}</td>
                  <td>
                    <span style={{ color: getPriorityColor(t.priority), fontWeight: 800, fontSize: '0.62rem', fontFamily: 'var(--font-mono)' }}>
                      {t.priority}
                    </span>
                  </td>
                  <td>{getStatusBadge(t.status)}</td>
                  <td>
                    {t.status === 'PENDING_APPROVAL' ? (
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                        <button
                          onClick={() => handleAction(t.id, 'approve')}
                          style={{
                            height: '24px',
                            background: 'var(--cyber-safe)',
                            border: 'none',
                            color: '#fff',
                            borderRadius: 3,
                            padding: '0 8px',
                            fontSize: '0.6rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 3
                          }}
                        >
                          <Check size={11} /> Approve
                        </button>
                        <button
                          onClick={() => handleAction(t.id, 'deny')}
                          style={{
                            height: '24px',
                            background: 'var(--cyber-danger)',
                            border: 'none',
                            color: '#fff',
                            borderRadius: 3,
                            padding: '0 8px',
                            fontSize: '0.6rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 3
                          }}
                        >
                          <X size={11} /> Deny
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.65rem', fontFamily: 'var(--font-mono)' }}>
                        Closed
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default ServiceRequestsView;
