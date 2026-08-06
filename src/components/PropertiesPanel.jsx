import React, { useState, useEffect } from 'react';

// Shown when an object is selected on the canvas. Lets you type the exact real-world
// width/length (in metres) instead of dragging resize handles — useful when a client
// has given you the actual marquee/stage/VIP area dimensions and you just want it placed
// at that exact size rather than eyeballing it.
export default function PropertiesPanel({ obj, pixelsPerMetre, onUpdate, onDelete, onClose }) {
  const isFixedSize = !!obj.fixedIconSize;
  const [widthM, setWidthM] = useState((obj.width / pixelsPerMetre).toFixed(2));
  const [heightM, setHeightM] = useState((obj.height / pixelsPerMetre).toFixed(2));
  const [label, setLabel] = useState(obj.label || obj.customLabel || '');
  const [rotation, setRotation] = useState(Math.round(obj.rotation || 0));

  // Keep fields in sync if a different object gets selected
  useEffect(() => {
    setWidthM((obj.width / pixelsPerMetre).toFixed(2));
    setHeightM((obj.height / pixelsPerMetre).toFixed(2));
    setLabel(obj.label || '');
    setRotation(Math.round(obj.rotation || 0));
  }, [obj.id]);

  const applySize = () => {
    const w = parseFloat(widthM);
    const h = parseFloat(heightM);
    if (!w || !h || w <= 0 || h <= 0) return;
    const newWidthPx = w * pixelsPerMetre;
    const newHeightPx = h * pixelsPerMetre;
    // Resize around the current centre point, not the top-left corner, so typing a new
    // size doesn't visually jump the shape off to one side.
    const centerX = obj.x + obj.width / 2;
    const centerY = obj.y + obj.height / 2;
    onUpdate({
      ...obj,
      width: newWidthPx,
      height: newHeightPx,
      x: centerX - newWidthPx / 2,
      y: centerY - newHeightPx / 2,
    });
  };

  const applyRotation = () => {
    const r = parseFloat(rotation);
    onUpdate({ ...obj, rotation: isNaN(r) ? 0 : r });
  };

  const applyLabel = () => {
    onUpdate({ ...obj, label });
  };

  const title = obj.kind === 'block' ? 'Labeled Area' : (obj.isCustom ? obj.label || 'Custom Symbol' : 'Symbol');

  return (
    <div style={panel}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <strong style={{ fontSize: 12, color: '#231F20' }}>{title}</strong>
        <button onClick={onClose} style={closeBtn} title="Deselect">×</button>
      </div>

      {obj.kind === 'block' && (
        <div style={{ marginBottom: 8 }}>
          <label style={fieldLabel}>Label</label>
          <div style={{ display: 'flex', gap: 4 }}>
            <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} style={{ ...input, flex: 1 }} />
            <button onClick={applyLabel} style={smallBtn}>Set</button>
          </div>
        </div>
      )}

      {isFixedSize ? (
        <div style={{ fontSize: 11, color: '#888', marginBottom: 8 }}>
          Fixed-size indication marker — not drawn to true scale, so no dimensions to set.
        </div>
      ) : (
        <div style={{ marginBottom: 8 }}>
          <label style={fieldLabel}>Exact size (metres)</label>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="number" step="0.1" value={widthM} onChange={(e) => setWidthM(e.target.value)} style={{ ...input, width: 60 }} />
            <span style={{ fontSize: 11, color: '#888' }}>×</span>
            <input type="number" step="0.1" value={heightM} onChange={(e) => setHeightM(e.target.value)} style={{ ...input, width: 60 }} />
            <span style={{ fontSize: 11, color: '#888' }}>m</span>
          </div>
          <button onClick={applySize} style={{ ...smallBtn, width: '100%', marginTop: 6 }}>Apply Size</button>
        </div>
      )}

      <div style={{ marginBottom: 8 }}>
        <label style={fieldLabel}>Rotation (°)</label>
        <div style={{ display: 'flex', gap: 4 }}>
          <input type="number" value={rotation} onChange={(e) => setRotation(e.target.value)} style={{ ...input, flex: 1 }} />
          <button onClick={applyRotation} style={smallBtn}>Set</button>
        </div>
      </div>

      <button onClick={onDelete} style={deleteBtn}>Delete</button>
    </div>
  );
}

const panel = {
  position: 'absolute', top: 12, right: 12, width: 200, background: '#fff', border: '1px solid #ddd',
  borderRadius: 6, padding: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.15)', zIndex: 50,
};
const fieldLabel = { fontSize: 10, color: '#666', display: 'block', marginBottom: 3, fontWeight: 600 };
const input = {
  padding: '5px 6px', fontSize: 12, border: '1px solid #ccc', borderRadius: 3, boxSizing: 'border-box',
};
const smallBtn = {
  background: '#231F20', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: 3, cursor: 'pointer', fontSize: 11, fontWeight: 600,
};
const closeBtn = {
  background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', color: '#999', lineHeight: 1, padding: 0,
};
const deleteBtn = {
  width: '100%', background: '#fff', color: '#DE1819', border: '1px solid #DE1819', padding: '6px', borderRadius: 3, cursor: 'pointer', fontSize: 11, fontWeight: 600, marginTop: 4,
};
