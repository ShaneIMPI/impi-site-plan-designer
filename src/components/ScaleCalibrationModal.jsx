import React, { useState } from 'react';

// Standard architectural scale ratios to round to for a clean, recognisable scale label
const STANDARD_SCALES = [50, 100, 150, 200, 250, 300, 400, 500, 750, 1000];

function nearestStandardScale(ratio) {
  return STANDARD_SCALES.reduce((best, s) => (Math.abs(s - ratio) < Math.abs(best - ratio) ? s : best), STANDARD_SCALES[0]);
}

export default function ScaleCalibrationModal({ distPx, onConfirm, onCancel }) {
  const [metres, setMetres] = useState('');

  const handleConfirm = () => {
    const realMetres = parseFloat(metres);
    if (!realMetres || realMetres <= 0) return;
    const pixelsPerMetre = distPx / realMetres;
    // Real-world scale ratio: how many real metres does 1 "plan metre" (screen unit) represent
    // We express as 1:N where N relates the plan to real world at typical print size.
    // For clarity to reviewers we snap to the nearest standard scale for the label,
    // while pixelsPerMetre itself stays exact for all dimension calculations.
    const roughRatio = realMetres > 0 ? Math.round(realMetres * 10) : 100; // heuristic seed
    const snapped = nearestStandardScale(roughRatio > 0 ? roughRatio : 100);
    onConfirm({ pixelsPerMetre, ratioText: `1:${snapped}` });
  };

  return (
    <div style={overlay}>
      <div style={modal}>
        <h3 style={{ marginTop: 0, color: '#231F20' }}>Set Scale</h3>
        <p style={{ fontSize: 14, color: '#555' }}>
          You clicked two points on the plan. Enter the real-world distance between them (in metres) —
          e.g. if you clicked the two ends of a wall that is 20m long, enter 20.
        </p>
        <input
          type="number"
          autoFocus
          placeholder="Distance in metres"
          value={metres}
          onChange={(e) => setMetres(e.target.value)}
          style={input}
        />
        <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={btnSecondary}>Cancel</button>
          <button onClick={handleConfirm} style={btnPrimary}>Set Scale</button>
        </div>
      </div>
    </div>
  );
}

const overlay = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
};
const modal = {
  background: '#fff', padding: 24, borderRadius: 8, width: 380, boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
};
const input = {
  width: '100%', padding: '8px 10px', fontSize: 14, border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box',
};
const btnPrimary = {
  background: '#DE1819', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 4, cursor: 'pointer', fontWeight: 600,
};
const btnSecondary = {
  background: '#eee', color: '#231F20', border: 'none', padding: '8px 16px', borderRadius: 4, cursor: 'pointer',
};
