import React, { useState } from 'react';
import { Layers, Plus, Play, Trash2 } from 'lucide-react';

const PALETTE = [
  { type: 'gateway', label: 'API Gateway' },
  { type: 'lb', label: 'Load Balancer' },
  { type: 'service', label: 'Microservices' },
  { type: 'cache', label: 'Redis Cache' },
  { type: 'db', label: 'Primary DB' },
  { type: 'replica', label: 'Read Replica' },
];

export default function SystemDesignLab({ completedMissions, onCompleteMission }) {
  const [tab, setTab] = useState('canvas');
  const [nodes, setNodes] = useState([
    { id: 'n1', type: 'gateway', label: 'API Gateway', x: 30, y: 80, config: 'Rate Limit: 5k/s' },
    { id: 'n2', type: 'db', label: 'Primary DB', x: 360, y: 80, config: 'Connections: 100' },
  ]);
  const [selectedNodeId, setSelectedNodeId] = useState('n1');
  const [rps, setRps] = useState(5000);
  const [simResult, setSimResult] = useState(null);

  function addComponent(item) {
    if (nodes.some((n) => n.type === item.type)) return;
    const id = `n-${Date.now()}`;
    const nextX = 60 + ((nodes.length * 110) % 440);
    const nextY = nodes.length % 2 === 0 ? 40 : 140;
    setNodes((prev) => [
      ...prev,
      { id, type: item.type, label: item.label, x: nextX, y: nextY, config: 'Replicas: 2' },
    ]);
    setSelectedNodeId(id);
  }

  function removeNode(id) {
    setNodes((prev) => prev.filter((n) => n.id !== id));
  }

  function handleDrop(e) {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if (!id) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(10, Math.min(rect.width - 140, e.clientX - rect.left - 60));
    const y = Math.max(10, Math.min(rect.height - 60, e.clientY - rect.top - 24));
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y } : n)));
  }

  function handleSimulate() {
    const hasLb = nodes.some((n) => n.type === 'lb');
    const hasCache = nodes.some((n) => n.type === 'cache');
    const hasReplica = nodes.some((n) => n.type === 'replica');
    const hasService = nodes.some((n) => n.type === 'service');

    let latency = Math.round(rps / 18);
    let errorRate = rps > 3000 ? 12.4 : 1.0;

    if (hasLb) {
      latency = Math.round(latency * 0.55);
      errorRate = Math.max(0, errorRate - 6.0);
    }
    if (hasCache) {
      latency = Math.round(latency * 0.45);
      errorRate = Math.max(0, errorRate - 4.5);
    }
    if (hasReplica) {
      latency = Math.round(latency * 0.75);
      errorRate = Math.max(0, errorRate - 1.5);
    }
    if (hasService) {
      latency = Math.max(18, Math.round(latency * 0.8));
      errorRate = Math.max(0, errorRate - 1.0);
    }

    const res = {
      p95Ms: latency,
      errorRate: Number(errorRate.toFixed(1)),
      bottleneck: !hasLb
        ? 'Single API node overloaded — add Load Balancer'
        : !hasCache
        ? 'High DB read pressure — add Redis Cache'
        : 'Balanced distributed throughput',
    };
    setSimResult(res);

    if (hasLb && hasCache && res.p95Ms < 80 && !completedMissions.includes('y3-m11')) {
      onCompleteMission('y3-m11');
    }
    if (
      hasLb &&
      hasCache &&
      hasReplica &&
      hasService &&
      rps >= 10000 &&
      res.errorRate === 0 &&
      !completedMissions.includes('y3-m12')
    ) {
      onCompleteMission('y3-m12');
    }
  }

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  return (
    <div className="cx-lab-panel">
      <div className="cx-lab-toolbar">
        <div className="fy-tabs-row">
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'canvas' ? 'active' : ''}`}
            onClick={() => setTab('canvas')}
          >
            <Layers size={15} /> Architecture Canvas
          </button>
          <button
            type="button"
            className={`fy-tab-btn ${tab === 'traffic' ? 'active' : ''}`}
            onClick={() => setTab('traffic')}
          >
            <Play size={15} /> Traffic &amp; Bottleneck Sim
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className={`fy-badge ${completedMissions.includes('y3-m11') ? 'fy-badge-green' : 'fy-badge-blue'}`}>
            Mission 11: Cache+LB {completedMissions.includes('y3-m11') ? '✓' : '(< 80ms)'}
          </span>
          <span className={`fy-badge ${completedMissions.includes('y3-m12') ? 'fy-badge-green' : 'fy-badge-purple'}`}>
            Mission 12: 10k RPS {completedMissions.includes('y3-m12') ? '✓' : '(0% Err)'}
          </span>
        </div>
      </div>

      <div className="cx-sim-box">
        <div className="cx-controls-row">
          <div className="cx-input-group">
            <span>Add Component:</span>
            {PALETTE.map((item) => (
              <button
                key={item.type}
                type="button"
                className="fy-btn fy-btn-secondary"
                onClick={() => addComponent(item)}
              >
                <Plus size={12} /> {item.label}
              </button>
            ))}
          </div>
          <button type="button" className="fy-btn fy-btn-primary" onClick={handleSimulate}>
            <Play size={14} /> Simulate Traffic ({rps.toLocaleString()} RPS)
          </button>
        </div>

        <div className="cx-controls-row">
          <div className="cx-input-group">
            <label>Traffic Load ({rps.toLocaleString()} RPS):</label>
            <input
              type="range"
              min={1000}
              max={12000}
              step={1000}
              value={rps}
              onChange={(e) => setRps(Number(e.target.value))}
            />
          </div>
          {selectedNode && (
            <div className="cx-input-group">
              <span>Selected: <strong>{selectedNode.label}</strong></span>
              <input
                type="text"
                className="cx-text-input"
                value={selectedNode.config}
                onChange={(e) =>
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === selectedNode.id ? { ...n, config: e.target.value } : n
                    )
                  )
                }
              />
            </div>
          )}
        </div>

        {tab === 'canvas' && (
          <div
            className="y3-arch-canvas"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {nodes.map((node, idx) => (
              <div
                key={node.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', node.id)}
                onClick={() => setSelectedNodeId(node.id)}
                className={`y3-arch-node ${selectedNodeId === node.id ? 'selected' : ''}`}
                style={{ left: node.x, top: node.y }}
              >
                <div className="y3-arch-node-head">
                  <span>{idx + 1}. {node.label}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeNode(node.id);
                    }}
                    aria-label={`Remove ${node.label}`}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <small>{node.config}</small>
              </div>
            ))}
          </div>
        )}

        {simResult && (
          <div className="y3-dark-metrics">
            <div className="y3-dark-kpi">
              <span>P95 Latency</span>
              <strong>{simResult.p95Ms} ms</strong>
            </div>
            <div className="y3-dark-kpi">
              <span>Error Rate</span>
              <strong>{simResult.errorRate}%</strong>
            </div>
            <div className="y3-dark-kpi">
              <span>Nodes Connected</span>
              <strong>{nodes.length}</strong>
            </div>
            <div className="y3-dark-kpi">
              <span>Diagnosis</span>
              <strong>{simResult.bottleneck}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
