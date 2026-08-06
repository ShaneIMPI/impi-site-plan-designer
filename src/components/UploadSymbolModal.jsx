import React, { useState } from 'react';
import { CATEGORIES } from '../symbols';

export default function UploadSymbolModal({ onConfirm, onCancel }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES.CUSTOM);
  const [pointOnly, setPointOnly] = useState(true);
  const [widthM, setWidthM] = useState('2');
  const [heightM, setHeightM] = useState('2');

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const handleConfirm = () => {
    if (!preview || !name.trim()) return;
    onConfirm({
      name: name.trim(),
      category,
      imageDataUrl: preview,
      fixedIconSize: pointOnly,
      widthM: pointOnly ? null : parseFloat(widthM) || 2,
      heightM: pointOnly ? null : parseFloat(heightM) || 2,
    });
  };

  return (
    <div style={overlay}>
      <div style={modal}>
        <h3 style={{ marginTop: 0, color: '#231F20' }}>Upload Custom Symbol</h3>
        <p style={{ fontSize: 13, color: '#555', marginTop: -6 }}>
          Upload your own signage, table style, gazebo photo, etc. It will be saved on this device and available in every future plan.
        </p>

        <label style={{ ...fileBtn, marginBottom: 10 }}>
          {preview ? 'Change Image' : 'Choose Image'}
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
        </label>

        {preview && (
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <img src={preview} alt="preview" style={{ maxWidth: '100%', maxHeight: 120, objectFit: 'contain', border: '1px solid #eee' }} />
          </div>
        )}

        <label style={fieldLabel}>Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. No Smoking Sign, Trestle Table" style={input} />

        <label style={fieldLabel}>Category (groups it in the legend)</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={input}>
          {Object.values(CATEGORIES).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <div style={{ marginTop: 10, marginBottom: 4 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#333', marginBottom: 4 }}>
            <input type="radio" checked={pointOnly} onChange={() => setPointOnly(true)} />
            Sign / indication marker — fixed display size, not drawn to true scale
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#333' }}>
            <input type="radio" checked={!pointOnly} onChange={() => setPointOnly(false)} />
            Furniture / structure — drawn to true scale (specify its real size)
          </label>
        </div>

        {!pointOnly && (
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={fieldLabel}>Width (m)</label>
              <input type="number" step="0.1" value={widthM} onChange={(e) => setWidthM(e.target.value)} style={input} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={fieldLabel}>Length (m)</label>
              <input type="number" step="0.1" value={heightM} onChange={(e) => setHeightM(e.target.value)} style={input} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginTop: 18, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={btnSecondary}>Cancel</button>
          <button onClick={handleConfirm} style={btnPrimary} disabled={!preview || !name.trim()}>Save Symbol</button>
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
  background: '#fff', padding: 24, borderRadius: 8, width: 380, boxShadow: '0 4px 24px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto',
};
const fieldLabel = { fontSize: 11, color: '#666', display: 'block', marginTop: 8, marginBottom: 3 };
const input = {
  width: '100%', padding: '8px 10px', fontSize: 14, border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box',
};
const fileBtn = {
  display: 'block', textAlign: 'center', padding: '8px 10px', background: '#fff', border: '1px solid #231F20',
  borderRadius: 4, fontSize: 12, cursor: 'pointer',
};
const btnPrimary = {
  background: '#DE1819', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 4, cursor: 'pointer', fontWeight: 600,
};
const btnSecondary = {
  background: '#eee', color: '#231F20', border: 'none', padding: '8px 16px', borderRadius: 4, cursor: 'pointer',
};
