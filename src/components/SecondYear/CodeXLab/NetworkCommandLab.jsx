import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Router,
  Network,
  Send,
  Wrench,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const PRESET_TOPOLOGIES = {
  star: {
    nodes: [
      { id: 'n-1', label: 'PC-1', type: 'pc', ip: '192.168.1.10', x: 100, y: 80 },
      { id: 'n-2', label: 'Switch-1', type: 'switch', ip: '192.168.1.1', x: 260, y: 140 },
      { id: 'n-3', label: 'Server', type: 'server', ip: '192.168.1.50', x: 430, y: 80 },
    ],
    links: [
      { id: 'l-1', from: 'n-1', to: 'n-2', broken: false },
      { id: 'l-2', from: 'n-2', to: 'n-3', broken: false },
    ],
  },
  faulty: {
    nodes: [
      { id: 'n-1', label: 'PC-1', type: 'pc', ip: '10.0.0.99', x: 90, y: 140 },
      { id: 'n-2', label: 'Switch-1', type: 'switch', ip: '192.168.1.2', x: 220, y: 70 },
      { id: 'n-3', label: 'Router-1', type: 'router', ip: '192.168.1.1', x: 350, y: 140 },
      { id: 'n-4', label: 'Server', type: 'server', ip: '192.168.1.50', x: 470, y: 70 },
    ],
    links: [
      { id: 'l-1', from: 'n-1', to: 'n-2', broken: false },
      { id: 'l-2', from: 'n-2', to: 'n-3', broken: true },
      { id: 'l-3', from: 'n-3', to: 'n-4', broken: false },
    ],
  },
};

function findActivePath(nodes, links, srcId, dstId) {
  const srcNode = nodes.find((n) => n.id === srcId);
  const dstNode = nodes.find((n) => n.id === dstId);
  if (!srcNode || !dstNode) return { ok: false, reason: 'Select valid source and destination.' };

  // Check subnet 192.168.1.x
  if (!srcNode.ip.startsWith('192.168.1.') || !dstNode.ip.startsWith('192.168.1.')) {
    return {
      ok: false,
      reason: `IP Subnet Mismatch: ${srcNode.label} (${srcNode.ip}) and ${dstNode.label} (${dstNode.ip}) must share 192.168.1.x.`,
    };
  }

  const adj = {};
  nodes.forEach((n) => {
    adj[n.id] = [];
  });
  links.forEach((l) => {
    if (!l.broken) {
      adj[l.from]?.push(l.to);
      adj[l.to]?.push(l.from);
    }
  });

  const queue = [[srcId]];
  const visited = new Set([srcId]);
  while (queue.length > 0) {
    const path = queue.shift();
    const curr = path[path.length - 1];
    if (curr === dstId) return { ok: true, path };
    for (const nxt of adj[curr] || []) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push([...path, nxt]);
      }
    }
  }

  return {
    ok: false,
    reason: 'Packet dropped! No unbroken physical path between source and destination.',
  };
}

export default function NetworkCommandLab({
  completedMissions = [],
  onCompleteMission,
}) {
  const [presetMode, setPresetMode] = useState('star');
  const [nodes, setNodes] = useState(PRESET_TOPOLOGIES.star.nodes);
  const [links, setLinks] = useState(PRESET_TOPOLOGIES.star.links);
  const [selectedNodeId, setSelectedNodeId] = useState('n-1');
  const [connectFromId, setConnectFromId] = useState(null);
  const [srcId, setSrcId] = useState('n-1');
  const [dstId, setDstId] = useState('n-3');
  const [packetPath, setPacketPath] = useState([]);
  const [packetHopIdx, setPacketHopIdx] = useState(-1);
  const [netFeedback, setNetFeedback] = useState(null);

  useEffect(() => {
    if (packetPath.length === 0 || packetHopIdx < 0) return undefined;
    if (packetHopIdx >= packetPath.length - 1) return undefined;
    const t = setTimeout(() => setPacketHopIdx((i) => i + 1), 450);
    return () => clearTimeout(t);
  }, [packetPath, packetHopIdx]);

  function loadPreset(name) {
    setPresetMode(name);
    const p = PRESET_TOPOLOGIES[name];
    setNodes(p.nodes.map((n) => ({ ...n })));
    setLinks(p.links.map((l) => ({ ...l })));
    setSelectedNodeId(p.nodes[0].id);
    setSrcId(p.nodes[0].id);
    setDstId(p.nodes[p.nodes.length - 1].id);
    setPacketPath([]);
    setPacketHopIdx(-1);
    setConnectFromId(null);
    setNetFeedback(null);
  }

  function addDevice(type) {
    const id = `n-${Date.now()}`;
    const idx = nodes.length + 1;
    const newNode = {
      id,
      label: `${type.toUpperCase()}-${idx}`,
      type,
      ip: `192.168.1.${10 + idx}`,
      x: 70 + ((idx * 75) % 410),
      y: 60 + ((idx * 45) % 140),
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(id);
  }

  function handleNodeClick(nodeId) {
    if (connectFromId) {
      if (connectFromId !== nodeId) {
        const exists = links.some(
          (l) =>
            (l.from === connectFromId && l.to === nodeId) ||
            (l.from === nodeId && l.to === connectFromId)
        );
        if (!exists) {
          setLinks((prev) => [
            ...prev,
            { id: `l-${Date.now()}`, from: connectFromId, to: nodeId, broken: false },
          ]);
        }
      }
      setConnectFromId(null);
      return;
    }
    setSelectedNodeId(nodeId);
  }

  function toggleLinkBroken(linkId) {
    setLinks((prev) =>
      prev.map((l) => (l.id === linkId ? { ...l, broken: !l.broken } : l))
    );
  }

  function handleSendPacket() {
    const res = findActivePath(nodes, links, srcId, dstId);
    if (!res.ok) {
      setPacketPath([]);
      setPacketHopIdx(-1);
      setNetFeedback({ ok: false, text: res.reason });
      return;
    }

    setPacketPath(res.path);
    setPacketHopIdx(0);
    const names = res.path.map((id) => nodes.find((n) => n.id === id)?.label || id);
    setNetFeedback({
      ok: true,
      text: `Packet delivered! Route: ${names.join(' → ')}`,
    });

    if (nodes.length >= 3 && !completedMissions.includes('mission-03')) {
      onCompleteMission('mission-03');
    }
    if (presetMode === 'faulty' && !completedMissions.includes('mission-04')) {
      onCompleteMission('mission-04');
    }
  }

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const activePacketNode =
    packetHopIdx >= 0 && packetPath[packetHopIdx]
      ? nodes.find((n) => n.id === packetPath[packetHopIdx])
      : null;

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${presetMode === 'star' ? 'active' : ''}`}
            onClick={() => loadPreset('star')}
          >
            <Network size={14} /> Star LAN Topology
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${presetMode === 'faulty' ? 'active' : ''}`}
            onClick={() => loadPreset('faulty')}
          >
            <Wrench size={14} /> Faulty Campus Backbone (Mission 04)
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('mission-03') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 03: Connected {completedMissions.includes('mission-03') ? '✓' : '(Pending)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('mission-04') ? 'fy-badge-green' : 'fy-badge-amber'}`}>
            Mission 04: Repair {completedMissions.includes('mission-04') ? '✓' : '(Pending)'}
          </span>
        </div>
      </div>

      <div className="cx-net-grid">
        {/* Interactive Canvas */}
        <div className="cx-sim-box">
          <div className="cx-controls-row" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="fy-btn fy-btn-secondary" onClick={() => addDevice('pc')}>
                <Plus size={13} /> Add PC
              </button>
              <button type="button" className="fy-btn fy-btn-secondary" onClick={() => addDevice('switch')}>
                <Plus size={13} /> Add Switch
              </button>
              <button type="button" className="fy-btn fy-btn-secondary" onClick={() => addDevice('router')}>
                <Plus size={13} /> Add Router
              </button>
              <button
                type="button"
                className={`fy-btn ${connectFromId ? 'fy-btn-primary' : 'fy-btn-secondary'}`}
                onClick={() =>
                  setConnectFromId(connectFromId ? null : selectedNodeId || nodes[0]?.id)
                }
              >
                {connectFromId ? 'Click Target Device...' : 'Connect Devices'}
              </button>
            </div>
          </div>

          <div className="cx-net-canvas">
            <svg viewBox="0 0 560 220" className="cx-net-svg">
              {links.map((l) => {
                const a = nodes.find((n) => n.id === l.from);
                const b = nodes.find((n) => n.id === l.to);
                if (!a || !b) return null;
                const isPathEdge =
                  packetPath.includes(l.from) && packetPath.includes(l.to) && !l.broken;
                return (
                  <g
                    key={l.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleLinkBroken(l.id)}
                  >
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={l.broken ? '#ef4444' : isPathEdge ? '#22c55e' : '#60a5fa'}
                      strokeWidth={isPathEdge ? 4 : 3}
                      strokeDasharray={l.broken ? '6 5' : undefined}
                    />
                    <title>Click link to toggle Broken / Active</title>
                  </g>
                );
              })}

              {nodes.map((n) => {
                const isSelected = n.id === selectedNodeId;
                return (
                  <g
                    key={n.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleNodeClick(n.id)}
                  >
                    <rect
                      x={n.x - 36}
                      y={n.y - 22}
                      width="72"
                      height="44"
                      rx="10"
                      fill={isSelected ? '#2563eb' : '#1e293b'}
                      stroke={isSelected ? '#93c5fd' : '#475569'}
                      strokeWidth="2"
                    />
                    <text x={n.x} y={n.y - 2} textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="700">
                      {n.label}
                    </text>
                    <text x={n.x} y={n.y + 13} textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
                      {n.ip}
                    </text>
                  </g>
                );
              })}

              {activePacketNode && (
                <circle
                  cx={activePacketNode.x}
                  cy={activePacketNode.y - 28}
                  r="8"
                  fill="#22c55e"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              )}
            </svg>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: 12, color: '#94a3b8' }}>
            Tip: Click any red dashed cable on the map to repair it, or select a node to edit its IP address.
          </p>
        </div>

        {/* Control Inspector */}
        <div className="fy-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <span className="pf-section-label">Device Inspector</span>
            {selectedNode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{selectedNode.label}</strong>
                  <span className="fy-badge fy-badge-blue">{selectedNode.type.toUpperCase()}</span>
                </div>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  IPv4 Address
                </label>
                <input
                  type="text"
                  className="cx-text-input"
                  value={selectedNode.ip}
                  onChange={(e) => {
                    const nextIp = e.target.value;
                    setNodes((prev) =>
                      prev.map((n) => (n.id === selectedNode.id ? { ...n, ip: nextIp } : n))
                    );
                  }}
                />
              </div>
            ) : null}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 12 }}>
            <span className="pf-section-label">Packet Transmission</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              <select value={srcId} onChange={(e) => setSrcId(e.target.value)} className="cx-select">
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    From: {n.label}
                  </option>
                ))}
              </select>
              <select value={dstId} onChange={(e) => setDstId(e.target.value)} className="cx-select">
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    To: {n.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" className="fy-btn fy-btn-primary" style={{ width: '100%' }} onClick={handleSendPacket}>
              <Send size={14} /> Send Packet
            </button>
          </div>

          {netFeedback && (
            <div className={`fy-feedback-box ${netFeedback.ok ? 'success' : 'error'}`}>
              {netFeedback.ok ? (
                <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              ) : (
                <AlertCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              )}
              {netFeedback.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
