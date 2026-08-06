import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import PlanCanvas from './components/PlanCanvas';
import Sidebar from './components/Sidebar';
import PlanFooter from './components/PlanFooter';
import Toolbar from './components/Toolbar';
import ScaleCalibrationModal from './components/ScaleCalibrationModal';
import UploadSymbolModal from './components/UploadSymbolModal';
import PropertiesPanel from './components/PropertiesPanel';
import { WORKING_WIDTH, WORKING_HEIGHT, LAYOUT } from './pageSizes';
import { getSymbolDef } from './symbols';
import { saveProject, listCustomSymbols, saveCustomSymbol, deleteCustomSymbol } from './db';
import { exportPdf, exportPng } from './utils/exportPlan';

// Update this list if you add more editors. No login system by design (Phase 1) —
// this is a simple attribution dropdown for the two IMPI editors using the tool.
const EDITOR_OPTIONS = [
  { name: 'Shane Steynfaardt', email: 'info@impi-secure.co.za' },
  { name: 'Colleague Name', email: 'colleague@impi-secure.co.za' }, // TODO: update with real name/email
];

export default function App() {
  const [backgroundSrc, setBackgroundSrc] = useState(null);
  const [objects, setObjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [scaleState, setScaleState] = useState({ pixelsPerMetre: 10, ratioText: null, pendingPoints: null, pendingDistPx: null });
  const [calibrating, setCalibrating] = useState(false);

  const [pendingSymbolType, setPendingSymbolType] = useState(null);
  const [pendingCustomSymbolId, setPendingCustomSymbolId] = useState(null);
  const [drawingBlock, setDrawingBlock] = useState(false);

  const [customSymbols, setCustomSymbols] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [eventLogoSrc, setEventLogoSrc] = useState(null);
  const [impiLogoSrc, setImpiLogoSrc] = useState(null); // optional: upload once, reused every project
  const [eventDetails, setEventDetails] = useState({ eventName: '', date: '', times: '', venue: '', attendance: '' });

  const [editorName, setEditorName] = useState('');
  const [pageSize, setPageSize] = useState('A4');

  const canvasWidth = WORKING_WIDTH * (1 - LAYOUT.sidebarWidthFraction);
  const canvasHeight = WORKING_HEIGHT * (1 - LAYOUT.footerHeightFraction);
  const sidebarWidth = WORKING_WIDTH * LAYOUT.sidebarWidthFraction;
  const footerHeight = WORKING_HEIGHT * LAYOUT.footerHeightFraction;

  const editor = EDITOR_OPTIONS.find((e) => e.name === editorName);
  const selectedObject = objects.find((o) => o.id === selectedId) || null;

  // Load the reusable custom symbol library from IndexedDB on first render
  useEffect(() => {
    listCustomSymbols().then(setCustomSymbols).catch(() => setCustomSymbols([]));
  }, []);

  const handleBackgroundUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBackgroundSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const handleEventLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setEventLogoSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const handleImpiLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImpiLogoSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const handleScaleConfirm = ({ pixelsPerMetre, ratioText }) => {
    setScaleState({ pixelsPerMetre, ratioText, pendingPoints: null, pendingDistPx: null });
  };

  const handleSymbolPlaced = useCallback((symbolType, pos) => {
    const def = getSymbolDef(symbolType);
    const ppm = scaleState.pixelsPerMetre || 10;
    // Point-type symbols (fire extinguisher, hydrant, assembly point, etc.) are drawn at
    // a fixed, legible size regardless of true scale — their real-world footprint isn't
    // what a reviewer needs, just their location. Footprint items (tents, stage, gazebo)
    // stay true-to-scale since their size matters for capacity/spacing review.
    const w = def.fixedIconSize ? def.iconSizePx : def.defaultSizeM.w * ppm;
    const h = def.fixedIconSize ? def.iconSizePx : def.defaultSizeM.h * ppm;
    setObjects((prev) => [...prev, {
      id: uuidv4(), kind: 'symbol', symbolType, x: pos.x - w / 2, y: pos.y - h / 2, width: w, height: h, rotation: 0,
      color: def.color, fill: def.fill, fixedIconSize: !!def.fixedIconSize,
    }]);
    setPendingSymbolType(null);
  }, [scaleState.pixelsPerMetre]);

  const handleCustomSymbolPlaced = useCallback((customSymbolId, pos) => {
    const cs = customSymbols.find((c) => c.id === customSymbolId);
    if (!cs) return;
    const ppm = scaleState.pixelsPerMetre || 10;
    const w = cs.fixedIconSize ? 40 : (cs.widthM || 2) * ppm;
    const h = cs.fixedIconSize ? 40 : (cs.heightM || 2) * ppm;
    setObjects((prev) => [...prev, {
      id: uuidv4(), kind: 'symbol', isCustom: true, customSymbolId: cs.id, imageDataUrl: cs.imageDataUrl,
      label: cs.name, category: cs.category, color: '#5B4636', fixedIconSize: !!cs.fixedIconSize,
      x: pos.x - w / 2, y: pos.y - h / 2, width: w, height: h, rotation: 0,
    }]);
    setPendingCustomSymbolId(null);
  }, [customSymbols, scaleState.pixelsPerMetre]);

  const handleAddCustomSymbol = async (data) => {
    const symbol = { id: uuidv4(), ...data };
    await saveCustomSymbol(symbol);
    setCustomSymbols((prev) => [...prev, symbol]);
    setShowUploadModal(false);
  };

  const handleDeleteCustomSymbol = async (id) => {
    await deleteCustomSymbol(id);
    setCustomSymbols((prev) => prev.filter((s) => s.id !== id));
  };

  const handleBlockDrawn = useCallback((rect) => {
    const label = window.prompt('Label for this area (e.g. "VIP Area"):', 'Area');
    if (label === null) { setDrawingBlock(false); return; }
    setObjects((prev) => [...prev, {
      id: uuidv4(), kind: 'block', label, x: rect.x, y: rect.y, width: rect.width, height: rect.height, rotation: 0, color: '#DE1819',
    }]);
    setDrawingBlock(false);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId && document.activeElement.tagName !== 'INPUT') {
        setObjects((prev) => prev.filter((o) => o.id !== selectedId));
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedId]);

  const handleSave = async () => {
    const project = {
      id: uuidv4(),
      eventName: eventDetails.eventName || 'Untitled Plan',
      eventDetails,
      objects,
      backgroundSrc,
      eventLogoSrc,
      scaleState,
      editorName,
      createdAt: new Date().toISOString(),
    };
    await saveProject(project);
    alert(`Saved "${project.eventName}" locally on this device.`);
  };

  const buildExportParams = () => ({
    pageKey: pageSize,
    objects,
    backgroundSrc,
    eventLogoSrc,
    impiLogoSrc,
    eventDetails,
    editorName,
    editorEmail: editor?.email || '',
    scaleState,
    workingWidth: canvasWidth,
    workingHeight: canvasHeight,
  });

  const handleExportPdf = async () => {
    if (!scaleState.ratioText) {
      if (!window.confirm('Scale has not been set. Export without a scale reference?')) return;
    }
    await exportPdf(buildExportParams());
  };

  const handleExportPng = async () => {
    if (!scaleState.ratioText) {
      if (!window.confirm('Scale has not been set. Export without a scale reference?')) return;
    }
    await exportPng(buildExportParams());
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'Calibri, Arial, sans-serif' }}>
      <div style={{ background: '#231F20', color: '#fff', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <strong style={{ color: '#DE1819' }}>IMPI</strong>
        <span>Site Plan Designer</span>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#aaa' }}>
          {impiLogoSrc ? '' : (
            <label style={{ cursor: 'pointer', textDecoration: 'underline' }}>
              Upload IMPI logo (used in footer)
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImpiLogoUpload} />
            </label>
          )}
        </span>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Toolbar
          onBackgroundUpload={handleBackgroundUpload}
          onCalibrateClick={() => { setCalibrating(true); setPendingSymbolType(null); setPendingCustomSymbolId(null); setDrawingBlock(false); }}
          scaleReady={!!scaleState.ratioText}
          pendingSymbolType={pendingSymbolType}
          setPendingSymbolType={setPendingSymbolType}
          pendingCustomSymbolId={pendingCustomSymbolId}
          setPendingCustomSymbolId={setPendingCustomSymbolId}
          customSymbols={customSymbols}
          onOpenUploadModal={() => setShowUploadModal(true)}
          onDeleteCustomSymbol={handleDeleteCustomSymbol}
          drawingBlock={drawingBlock}
          setDrawingBlock={setDrawingBlock}
          onExportPdf={handleExportPdf}
          onExportPng={handleExportPng}
          onSave={handleSave}
          editorName={editorName}
          setEditorName={setEditorName}
          editorOptions={EDITOR_OPTIONS}
          pageSize={pageSize}
          setPageSize={setPageSize}
        />

        <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: 16, background: '#e9e9e9' }}>
          <div style={{ display: 'flex', boxShadow: '0 2px 12px rgba(0,0,0,0.15)' }}>
            <div style={{ position: 'relative' }}>
              <PlanCanvas
                width={canvasWidth}
                height={canvasHeight}
                backgroundSrc={backgroundSrc}
                objects={objects}
                setObjects={setObjects}
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                scaleState={scaleState}
                setScaleState={setScaleState}
                calibrating={calibrating}
                setCalibrating={setCalibrating}
                pendingSymbolType={pendingSymbolType}
                onSymbolPlaced={handleSymbolPlaced}
                pendingCustomSymbolId={pendingCustomSymbolId}
                onCustomSymbolPlaced={handleCustomSymbolPlaced}
                drawingBlock={drawingBlock}
                onBlockDrawn={handleBlockDrawn}
              />
              {selectedObject && (
                <PropertiesPanel
                  obj={selectedObject}
                  pixelsPerMetre={scaleState.pixelsPerMetre}
                  onUpdate={(updated) => setObjects((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))}
                  onDelete={() => { setObjects((prev) => prev.filter((o) => o.id !== selectedId)); setSelectedId(null); }}
                  onClose={() => setSelectedId(null)}
                />
              )}
              <PlanFooter
                widthPx={canvasWidth + sidebarWidth}
                heightPx={footerHeight}
                editorName={editorName}
                editorEmail={editor?.email}
                logoSrc={impiLogoSrc}
              />
            </div>
            <Sidebar
              widthPx={sidebarWidth}
              heightPx={canvasHeight}
              eventLogoSrc={eventLogoSrc}
              onEventLogoUpload={handleEventLogoUpload}
              eventDetails={eventDetails}
              setEventDetails={setEventDetails}
              objects={objects}
              pixelsPerMetre={scaleState.pixelsPerMetre}
            />
          </div>
          <p style={{ fontSize: 12, color: '#777', marginTop: 10 }}>
            Tip: select an object and press Delete/Backspace to remove it. Drag corner handles to resize, top handle to rotate.
          </p>
        </div>
      </div>

      {scaleState.pendingPoints && (
        <ScaleCalibrationModal
          distPx={scaleState.pendingDistPx}
          onConfirm={handleScaleConfirm}
          onCancel={() => setScaleState((prev) => ({ ...prev, pendingPoints: null, pendingDistPx: null }))}
        />
      )}

      {showUploadModal && (
        <UploadSymbolModal
          onConfirm={handleAddCustomSymbol}
          onCancel={() => setShowUploadModal(false)}
        />
      )}
    </div>
  );
}
