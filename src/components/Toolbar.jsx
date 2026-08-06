import React from 'react';
import { SYMBOL_LIBRARY, CATEGORIES } from '../symbols';
import SymbolIcon from './SymbolIcon';
import { Stage, Layer } from 'react-konva';

export default function Toolbar({
  onBackgroundUpload,
  onCalibrateClick,
  scaleReady,
  pendingSymbolType,
  setPendingSymbolType,
  drawingBlock,
  setDrawingBlock,
  onExportPdf,
  onExportPng,
  onSave,
  editorName,
  setEditorName,
  editorOptions,
  pageSize,
  setPageSize,
  customSymbols,
  pendingCustomSymbolId,
  setPendingCustomSymbolId,
  onOpenUploadModal,
  onDeleteCustomSymbol,
}) {
  const grouped = SYMBOL_LIBRARY.reduce((acc, s) => {
    acc[s.category] = acc[s.category] || [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <div style={{ width: 220, borderRight: '1px solid #ddd', padding: 12, overflowY: 'auto', boxSizing: 'border-box', background: '#fafafa' }}>
      <div style={sectionTitle}>1. Background</div>
      <label style={fileBtn}>
        Upload Plan Image
        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={onBackgroundUpload} />
      </label>

      <div style={sectionTitle}>2. Scale</div>
      <button onClick={onCalibrateClick} style={{ ...actionBtn, background: scaleReady ? '#2E8B57' : '#DE1819' }}>
        {scaleReady ? '✓ Scale Set — Recalibrate' : 'Set Scale (click 2 points)'}
      </button>

      <div style={sectionTitle}>3. Draw Area</div>
      <button
        onClick={() => { setDrawingBlock(!drawingBlock); setPendingSymbolType(null); setPendingCustomSymbolId(null); }}
        style={{ ...actionBtn, background: drawingBlock ? '#231F20' : '#fff', color: drawingBlock ? '#fff' : '#231F20', border: '1px solid #231F20' }}
      >
        {drawingBlock ? 'Drawing... (click to cancel)' : 'Draw Labeled Area'}
      </button>

      <div style={sectionTitle}>4. Symbols</div>
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat} style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#666', marginBottom: 4 }}>{cat}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {items.map((s) => (
              <button
                key={s.type}
                onClick={() => { setPendingSymbolType(pendingSymbolType === s.type ? null : s.type); setDrawingBlock(false); }}
                title={s.label}
                style={{
                  border: pendingSymbolType === s.type ? '2px solid #DE1819' : '1px solid #ddd',
                  borderRadius: 4, background: '#fff', padding: 4, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center',
                }}
              >
                <Stage width={36} height={36} listening={false}>
                  <Layer><SymbolIcon type={s.type} width={36} height={36} color={s.color} fill={s.fill} /></Layer>
                </Stage>
                <span style={{ fontSize: 9, marginTop: 2, textAlign: 'center', lineHeight: 1.1 }}>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      <div style={sectionTitle}>5. Your Custom Symbols</div>
      <button
        onClick={onOpenUploadModal}
        style={{ ...actionBtn, background: '#fff', color: '#DE1819', border: '1px dashed #DE1819', marginBottom: 10 }}
      >
        + Upload Custom Symbol
      </button>
      {customSymbols.length === 0 && (
        <div style={{ fontSize: 11, color: '#999', marginBottom: 10 }}>
          Upload your own signage, table style, or gazebo photo — it'll be saved here for every future plan.
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
        {customSymbols.map((cs) => (
          <div key={cs.id} style={{ position: 'relative' }}>
            <button
              onClick={() => { setPendingCustomSymbolId(pendingCustomSymbolId === cs.id ? null : cs.id); setPendingSymbolType(null); setDrawingBlock(false); }}
              title={cs.name}
              style={{
                width: '100%',
                border: pendingCustomSymbolId === cs.id ? '2px solid #DE1819' : '1px solid #ddd',
                borderRadius: 4, background: '#fff', padding: 4, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center',
              }}
            >
              <img src={cs.imageDataUrl} alt={cs.name} style={{ width: 36, height: 36, objectFit: 'contain' }} />
              <span style={{ fontSize: 9, marginTop: 2, textAlign: 'center', lineHeight: 1.1 }}>{cs.name}</span>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); if (window.confirm(`Remove "${cs.name}" from your custom symbols?`)) onDeleteCustomSymbol(cs.id); }}
              title="Remove"
              style={{ position: 'absolute', top: -6, right: -6, width: 16, height: 16, borderRadius: '50%', background: '#231F20', color: '#fff', border: 'none', fontSize: 10, lineHeight: '16px', cursor: 'pointer', padding: 0 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div style={sectionTitle}>6. Editor</div>
      <select value={editorName} onChange={(e) => setEditorName(e.target.value)} style={{ width: '100%', padding: 6, fontSize: 12, marginBottom: 12 }}>
        <option value="">Select editor...</option>
        {editorOptions.map((e) => (
          <option key={e.name} value={e.name}>{e.name}</option>
        ))}
      </select>

      <div style={sectionTitle}>7. Export</div>
      <select value={pageSize} onChange={(e) => setPageSize(e.target.value)} style={{ width: '100%', padding: 6, fontSize: 12, marginBottom: 8 }}>
        <option value="A4">A4 Landscape</option>
        <option value="A3">A3 Landscape</option>
        <option value="A1">A1 Landscape</option>
      </select>
      <button onClick={onSave} style={{ ...actionBtn, background: '#fff', color: '#231F20', border: '1px solid #231F20' }}>Save Project</button>
      <button onClick={onExportPdf} style={{ ...actionBtn, background: '#DE1819' }}>Export PDF (Vector)</button>
      <button onClick={onExportPng} style={{ ...actionBtn, background: '#231F20' }}>Export PNG (300 DPI)</button>
    </div>
  );
}

const sectionTitle = { fontSize: 12, fontWeight: 700, color: '#231F20', margin: '14px 0 8px', textTransform: 'uppercase', letterSpacing: 0.3 };
const fileBtn = {
  display: 'block', textAlign: 'center', padding: '8px 10px', background: '#fff', border: '1px solid #231F20',
  borderRadius: 4, fontSize: 12, cursor: 'pointer', marginBottom: 4,
};
const actionBtn = {
  display: 'block', width: '100%', textAlign: 'center', padding: '8px 10px', color: '#fff', border: 'none',
  borderRadius: 4, fontSize: 12, cursor: 'pointer', marginBottom: 8, fontWeight: 600,
};
