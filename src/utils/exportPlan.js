import Konva from 'konva';
import jsPDF from 'jspdf';
import { PAGE_SIZES, LAYOUT } from '../pageSizes';
import { getSymbolDef } from '../symbols';
import { IMPI_DETAILS } from '../components/PlanFooter';

// Builds a full-resolution, offscreen Konva stage replicating the entire page
// (main canvas + right sidebar + footer) at the chosen print size / DPI, then
// returns a high-resolution PNG data URL. This is what gets embedded into the
// PDF and what gets downloaded directly for PNG export.
//
// Note on "vector": symbols/blocks/text are drawn fresh at full print resolution
// (not scaled up from a small screen render), so there is no pixelation from
// upscaling. The one exception is the uploaded background image itself, which
// is only as sharp as the source photo the client supplied.
async function renderFullPageToDataURL({
  pageKey,
  objects,
  backgroundImg,
  eventLogoImg,
  impiLogoImg,
  customImageMap,
  eventDetails,
  editorName,
  editorEmail,
  scaleState,
  workingWidth,
  workingHeight,
}) {
  const page = PAGE_SIZES[pageKey];
  const outW = page.widthPx300;
  const outH = page.heightPx300;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-99999px';
  document.body.appendChild(container);

  const stage = new Konva.Stage({ container, width: outW, height: outH });
  const layer = new Konva.Layer();
  stage.add(layer);

  const sidebarW = outW * LAYOUT.sidebarWidthFraction;
  const footerH = outH * LAYOUT.footerHeightFraction;
  const canvasW = outW - sidebarW;
  const canvasH = outH - footerH;
  // BUGFIX: scaleFactor must be derived from the canvas-only width (excluding the
  // sidebar) on both sides of the ratio, since `workingWidth` passed in is also the
  // canvas-only width from the editor. Using the full page width here previously made
  // every object land further right/down than intended, worse the closer to the edge.
  const scaleFactor = canvasW / workingWidth;

  // Background
  layer.add(new Konva.Rect({ x: 0, y: 0, width: outW, height: outH, fill: '#ffffff' }));

  if (backgroundImg) {
    layer.add(new Konva.Image({ image: backgroundImg, x: 0, y: 0, width: canvasW, height: canvasH, opacity: 0.85 }));
  }

  // Draw all objects scaled up to print resolution
  objects.forEach((obj) => {
    const x = obj.x * scaleFactor;
    const y = obj.y * scaleFactor;
    const w = obj.width * scaleFactor;
    const h = obj.height * scaleFactor;

    if (obj.kind === 'block') {
      const group = new Konva.Group({ x, y, rotation: obj.rotation || 0 });
      group.add(new Konva.Rect({
        width: w, height: h, stroke: obj.color || '#DE1819', strokeWidth: 3,
        dash: [14, 7], fill: obj.fill || 'rgba(222,24,25,0.05)',
      }));
      group.add(new Konva.Text({ text: obj.label || 'Area', fontSize: 24, fontStyle: 'bold', fill: obj.color || '#DE1819', x: 8, y: 8 }));
      layer.add(group);
    } else if (obj.kind === 'symbol' && obj.isCustom) {
      const img = customImageMap?.[obj.imageDataUrl];
      if (img) {
        layer.add(new Konva.Image({ image: img, x, y, width: w, height: h, rotation: obj.rotation || 0 }));
      }
    } else if (obj.kind === 'symbol') {
      const def = getSymbolDef(obj.symbolType);
      const color = obj.color || def?.color || '#231F20';
      const group = new Konva.Group({ x, y, rotation: obj.rotation || 0 });
      // Simple print-res redraw of each symbol type (mirrors SymbolIcon.jsx logic)
      drawSymbolForPrint(group, obj.symbolType, w, h, color);
      layer.add(group);
    }
  });

  // Scale bar (bottom-left of canvas area)
  if (scaleState?.ratioText) {
    const sbX = 24 * scaleFactor;
    const sbY = canvasH - 60 * scaleFactor;
    const barLen = 100 * scaleFactor;
    const g = new Konva.Group({ x: sbX, y: sbY });
    g.add(new Konva.Line({ points: [0, 10, barLen, 10], stroke: '#231F20', strokeWidth: 3 }));
    g.add(new Konva.Line({ points: [0, 2, 0, 18], stroke: '#231F20', strokeWidth: 3 }));
    g.add(new Konva.Line({ points: [barLen, 2, barLen, 18], stroke: '#231F20', strokeWidth: 3 }));
    g.add(new Konva.Text({ text: `SCALE ${scaleState.ratioText}`, x: 0, y: 24, fontSize: 22, fontStyle: 'bold', fill: '#231F20' }));
    layer.add(g);
  }

  // Border around main canvas area
  layer.add(new Konva.Rect({ x: 0, y: 0, width: canvasW, height: canvasH, stroke: '#ccc', strokeWidth: 1 }));

  // --- Sidebar ---
  const sbX0 = canvasW;
  layer.add(new Konva.Rect({ x: sbX0, y: 0, width: sidebarW, height: canvasH, fill: '#fafafa', stroke: '#ddd', strokeWidth: 1 }));

  let cursorY = 20 * scaleFactor;
  const pad = 16 * scaleFactor;

  // Event logo box
  const logoBoxH = 130 * scaleFactor;
  layer.add(new Konva.Rect({ x: sbX0 + pad, y: cursorY, width: sidebarW - pad * 2, height: logoBoxH, stroke: '#bbb', dash: [6, 4], fill: '#fff' }));
  if (eventLogoImg) {
    // Fit contain
    const boxW = sidebarW - pad * 2;
    const ratio = Math.min(boxW / eventLogoImg.width, logoBoxH / eventLogoImg.height);
    const iw = eventLogoImg.width * ratio;
    const ih = eventLogoImg.height * ratio;
    layer.add(new Konva.Image({
      image: eventLogoImg,
      x: sbX0 + pad + (boxW - iw) / 2,
      y: cursorY + (logoBoxH - ih) / 2,
      width: iw, height: ih,
    }));
  }
  cursorY += logoBoxH + 24 * scaleFactor;

  // Event details
  // Font sizes reduced from earlier draft — the previous sizes caused wrapped lines
  // (e.g. a long venue name or event name) to overlap the next field, since cursorY
  // advanced by a fixed amount regardless of how many lines the text actually wrapped to.
  const titleFont = 16 * scaleFactor;
  const bodyFont = 13 * scaleFactor;
  layer.add(new Konva.Text({ text: 'EVENT DETAILS', x: sbX0 + pad, y: cursorY, fontSize: titleFont, fontStyle: 'bold', fill: '#231F20' }));
  layer.add(new Konva.Line({ points: [sbX0 + pad, cursorY + titleFont + 4, sbX0 + sidebarW - pad, cursorY + titleFont + 4], stroke: '#DE1819', strokeWidth: 3 }));
  cursorY += titleFont + 14 * scaleFactor;

  const detailRows = [
    ['Event Name', eventDetails.eventName],
    ['Date', eventDetails.date],
    ['Times', eventDetails.times],
    ['Venue', eventDetails.venue],
    ['Expected Attendance', eventDetails.attendance],
  ];
  detailRows.forEach(([label, val]) => {
    // BUGFIX: measure the real wrapped height of each field (a long venue/event name
    // can wrap to 2+ lines) and advance cursorY by that, instead of a fixed guess —
    // this is what was causing fields to overlap on export.
    const node = new Konva.Text({
      text: `${label}: ${val || '—'}`, x: sbX0 + pad, y: cursorY, fontSize: bodyFont, fill: '#333',
      width: sidebarW - pad * 2, wrap: 'word', lineHeight: 1.25,
    });
    layer.add(node);
    cursorY += node.height() + 6 * scaleFactor;
  });

  cursorY += 16 * scaleFactor;

  // Legend
  layer.add(new Konva.Text({ text: 'LEGEND', x: sbX0 + pad, y: cursorY, fontSize: titleFont, fontStyle: 'bold', fill: '#231F20' }));
  layer.add(new Konva.Line({ points: [sbX0 + pad, cursorY + titleFont + 4, sbX0 + sidebarW - pad, cursorY + titleFont + 4], stroke: '#DE1819', strokeWidth: 3 }));
  cursorY += titleFont + 14 * scaleFactor;

  const legendRows = [];
  objects.forEach((obj) => {
    if (obj.kind === 'symbol' && obj.isCustom) {
      const dims = obj.fixedIconSize ? '' : `${(obj.width / (scaleState?.pixelsPerMetre || 10)).toFixed(1)}m x ${(obj.height / (scaleState?.pixelsPerMetre || 10)).toFixed(1)}m`;
      legendRows.push({ category: obj.category || 'Custom Items', label: obj.label, dims, color: obj.color || '#5B4636' });
    } else if (obj.kind === 'symbol') {
      const def = getSymbolDef(obj.symbolType);
      if (def) {
        const dims = def.fixedIconSize ? '' : `${(obj.width / (scaleState?.pixelsPerMetre || 10)).toFixed(1)}m x ${(obj.height / (scaleState?.pixelsPerMetre || 10)).toFixed(1)}m`;
        legendRows.push({ category: def.category, label: def.label, dims, color: def.color });
      }
    } else if (obj.kind === 'block') {
      legendRows.push({
        category: 'Custom Areas',
        label: obj.label || 'Area',
        dims: `${(obj.width / (scaleState?.pixelsPerMetre || 10)).toFixed(1)}m x ${(obj.height / (scaleState?.pixelsPerMetre || 10)).toFixed(1)}m`,
        color: obj.color || '#DE1819',
      });
    }
  });
  const grouped = legendRows.reduce((acc, r) => { (acc[r.category] = acc[r.category] || []).push(r); return acc; }, {});

  const legendFont = 11 * scaleFactor;
  Object.entries(grouped).forEach(([cat, items]) => {
    layer.add(new Konva.Text({ text: cat.toUpperCase(), x: sbX0 + pad, y: cursorY, fontSize: legendFont, fontStyle: 'bold', fill: '#DE1819' }));
    cursorY += legendFont * 1.5;
    items.forEach((item) => {
      const itemText = item.dims ? `${item.label} — ${item.dims}` : item.label;
      const itemNode = new Konva.Text({
        text: itemText, x: sbX0 + pad + 18 * scaleFactor, y: cursorY, fontSize: legendFont, fill: '#333',
        width: sidebarW - pad * 2 - 18 * scaleFactor, wrap: 'word', lineHeight: 1.2,
      });
      layer.add(new Konva.Rect({ x: sbX0 + pad, y: cursorY + 3, width: 10 * scaleFactor, height: 10 * scaleFactor, fill: item.color }));
      layer.add(itemNode);
      cursorY += Math.max(itemNode.height(), legendFont * 1.4) + 4 * scaleFactor;
    });
    cursorY += 8 * scaleFactor;
  });

  // --- Footer ---
  const footerY = canvasH;
  layer.add(new Konva.Rect({ x: 0, y: footerY, width: outW, height: footerH, fill: '#fff' }));
  layer.add(new Konva.Line({ points: [0, footerY, outW, footerY], stroke: '#DE1819', strokeWidth: 4 }));

  const footerPad = 20 * scaleFactor;
  const footerCenterY = footerY + footerH / 2;

  if (impiLogoImg) {
    const logoH = footerH * 0.55;
    const ratio = logoH / impiLogoImg.height;
    layer.add(new Konva.Image({ image: impiLogoImg, x: footerPad, y: footerCenterY - logoH / 2, width: impiLogoImg.width * ratio, height: logoH }));
  }

  const footerTextX = footerPad + (impiLogoImg ? 140 * scaleFactor : 0);
  layer.add(new Konva.Text({
    text: IMPI_DETAILS.companyName,
    x: footerTextX, y: footerCenterY - 24 * scaleFactor, fontSize: 16 * scaleFactor, fontStyle: 'bold', fill: '#231F20',
  }));
  layer.add(new Konva.Text({
    text: `${IMPI_DETAILS.phone} | ${IMPI_DETAILS.email} | ${IMPI_DETAILS.website}`,
    x: footerTextX, y: footerCenterY + 2 * scaleFactor, fontSize: 14 * scaleFactor, fill: '#555',
  }));

  layer.add(new Konva.Text({
    text: `Drafted by: ${editorName || '—'}`,
    x: outW - 320 * scaleFactor, y: footerCenterY - 24 * scaleFactor, fontSize: 14 * scaleFactor, fontStyle: 'bold', fill: '#231F20', align: 'right', width: 300 * scaleFactor,
  }));
  layer.add(new Konva.Text({
    text: editorEmail || '',
    x: outW - 320 * scaleFactor, y: footerCenterY + 2 * scaleFactor, fontSize: 13 * scaleFactor, fill: '#555', align: 'right', width: 300 * scaleFactor,
  }));

  layer.draw();
  const dataUrl = stage.toDataURL({ pixelRatio: 1, mimeType: 'image/png' });

  stage.destroy();
  document.body.removeChild(container);

  return { dataUrl, outW, outH, page };
}

function drawSymbolForPrint(group, type, w, h, color) {
  // Mirrors SymbolIcon.jsx but built with plain Konva nodes for offscreen export
  const K = Konva;
  switch (type) {
    case 'fire_extinguisher':
      group.add(new K.Circle({ x: w / 2, y: h / 2, radius: Math.min(w, h) / 2 - 2, fill: '#fff', stroke: color, strokeWidth: 3 }));
      group.add(new K.Rect({ x: w * 0.42, y: h * 0.15, width: w * 0.16, height: h * 0.55, cornerRadius: 4, fill: color }));
      break;
    case 'assembly_point':
      group.add(new K.Rect({ width: w, height: h, fill: '#E8F5E9', stroke: color, strokeWidth: 3 }));
      group.add(new K.Circle({ x: w / 2, y: h * 0.35, radius: Math.min(w, h) * 0.15, fill: color }));
      break;
    case 'medical_point':
      group.add(new K.Rect({ width: w, height: h, fill: '#E3F2FD', stroke: color, strokeWidth: 3 }));
      group.add(new K.Rect({ x: w * 0.42, y: h * 0.2, width: w * 0.16, height: h * 0.6, fill: color }));
      group.add(new K.Rect({ x: w * 0.2, y: h * 0.42, width: w * 0.6, height: h * 0.16, fill: color }));
      break;
    case 'stage':
      group.add(new K.Rect({ width: w, height: h, fill: '#231F20', stroke: color, strokeWidth: 2 }));
      group.add(new K.Text({ text: 'STAGE', x: 0, y: h / 2 - 10, width: w, align: 'center', fontSize: 18, fill: '#fff', fontStyle: 'bold' }));
      break;
    default:
      group.add(new K.Rect({ width: w, height: h, fill: '#fff', stroke: color, strokeWidth: 3 }));
  }
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function buildCustomImageMap(objects) {
  const uniqueSrcs = [...new Set(objects.filter((o) => o.kind === 'symbol' && o.isCustom && o.imageDataUrl).map((o) => o.imageDataUrl))];
  const loaded = await Promise.all(uniqueSrcs.map((src) => loadImage(src)));
  const map = {};
  uniqueSrcs.forEach((src, i) => { map[src] = loaded[i]; });
  return map;
}

export async function exportPng(params) {
  const [backgroundImg, eventLogoImg, impiLogoImg, customImageMap] = await Promise.all([
    loadImage(params.backgroundSrc), loadImage(params.eventLogoSrc), loadImage(params.impiLogoSrc), buildCustomImageMap(params.objects),
  ]);
  const { dataUrl } = await renderFullPageToDataURL({ ...params, backgroundImg, eventLogoImg, impiLogoImg, customImageMap });
  const link = document.createElement('a');
  link.download = `${(params.eventDetails.eventName || 'site-plan').replace(/\s+/g, '_')}_${params.pageKey}.png`;
  link.href = dataUrl;
  link.click();
}

export async function exportPdf(params) {
  const [backgroundImg, eventLogoImg, impiLogoImg, customImageMap] = await Promise.all([
    loadImage(params.backgroundSrc), loadImage(params.eventLogoSrc), loadImage(params.impiLogoSrc), buildCustomImageMap(params.objects),
  ]);
  const { dataUrl, page } = await renderFullPageToDataURL({ ...params, backgroundImg, eventLogoImg, impiLogoImg, customImageMap });

  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [page.widthMm, page.heightMm] });
  pdf.addImage(dataUrl, 'PNG', 0, 0, page.widthMm, page.heightMm, undefined, 'FAST');
  pdf.save(`${(params.eventDetails.eventName || 'site-plan').replace(/\s+/g, '_')}_${params.pageKey}.pdf`);
}
