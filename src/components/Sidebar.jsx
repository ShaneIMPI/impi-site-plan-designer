import React from 'react';
import { getSymbolDef } from '../symbols';

export default function Sidebar({
  widthPx,
  heightPx,
  eventLogoSrc,
  onEventLogoUpload,
  eventDetails,
  setEventDetails,
  objects,
  pixelsPerMetre,
}) {
  // Build legend rows grouped by category
  const rows = [];
  objects.forEach((obj) => {
    if (obj.kind === 'symbol') {
      if (obj.isCustom) {
        rows.push({
          category: obj.category || 'Custom Items',
          label: obj.label,
          dims: obj.fixedIconSize ? '' : `${(obj.width / pixelsPerMetre).toFixed(1)}m x ${(obj.height / pixelsPerMetre).toFixed(1)}m`,
          color: obj.color || '#888',
        });
      } else {
        const def = getSymbolDef(obj.symbolType);
        if (def) {
          rows.push({
            category: def.category,
            label: def.label,
            dims: def.fixedIconSize ? '' : `${(obj.width / pixelsPerMetre).toFixed(1)}m x ${(obj.height / pixelsPerMetre).toFixed(1)}m`,
            color: def.color,
          });
        }
      }
    } else if (obj.kind === 'block') {
      const realW = (obj.width / pixelsPerMetre).toFixed(1);
      const realH = (obj.height / pixelsPerMetre).toFixed(1);
      rows.push({ category: 'Custom Areas', label: obj.label || 'Area', dims: `${realW}m x ${realH}m`, color: obj.color || '#DE1819' });
    }
  });

  const grouped = rows.reduce((acc, r) => {
    acc[r.category] = acc[r.category] || [];
    acc[r.category].push(r);
    return acc;
  }, {});

  return (
    <div style={{ width: widthPx, height: heightPx, background: '#fafafa', borderLeft: '1px solid #ddd', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', padding: 12, overflowY: 'auto' }}>
      {/* Event logo block */}
      <div style={{ border: '1px dashed #bbb', borderRadius: 4, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, background: '#fff', overflow: 'hidden' }}>
        {eventLogoSrc ? (
          <img src={eventLogoSrc} alt="Event logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
        ) : (
          <label style={{ fontSize: 12, color: '#888', cursor: 'pointer', textAlign: 'center' }}>
            Click to upload<br />event logo
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={onEventLogoUpload} />
          </label>
        )}
      </div>

      {/* Event details */}
      <div style={{ marginBottom: 14 }}>
        <div style={sectionTitle}>Event Details</div>
        <FieldInput label="Event Name" value={eventDetails.eventName} onChange={(v) => setEventDetails({ ...eventDetails, eventName: v })} />
        <FieldInput label="Date" value={eventDetails.date} onChange={(v) => setEventDetails({ ...eventDetails, date: v })} type="date" />
        <FieldInput label="Times" value={eventDetails.times} onChange={(v) => setEventDetails({ ...eventDetails, times: v })} placeholder="e.g. 08:00 - 22:00" />
        <FieldInput label="Venue" value={eventDetails.venue} onChange={(v) => setEventDetails({ ...eventDetails, venue: v })} />
        <FieldInput label="Expected Attendance" value={eventDetails.attendance} onChange={(v) => setEventDetails({ ...eventDetails, attendance: v })} />
      </div>

      {/* Legend */}
      <div>
        <div style={sectionTitle}>Legend</div>
        {Object.keys(grouped).length === 0 && (
          <div style={{ fontSize: 12, color: '#999' }}>Place symbols or draw labeled areas to populate the legend.</div>
        )}
        {Object.entries(grouped).map(([cat, items]) => (
          <div key={cat} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#DE1819', textTransform: 'uppercase', marginBottom: 4 }}>{cat}</div>
            {items.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', fontSize: 12, marginBottom: 3 }}>
                <span style={{ width: 10, height: 10, background: item.color, display: 'inline-block', marginRight: 6, borderRadius: 2, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{item.label}</span>
                <span style={{ color: '#666' }}>{item.dims}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function FieldInput({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <label style={{ fontSize: 11, color: '#666', display: 'block', marginBottom: 2 }}>{label}</label>
      <input
        type={type}
        value={value || ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: '100%', fontSize: 12, padding: '5px 6px', border: '1px solid #ddd', borderRadius: 3, boxSizing: 'border-box' }}
      />
    </div>
  );
}

const sectionTitle = { fontSize: 13, fontWeight: 700, color: '#231F20', marginBottom: 8, borderBottom: '2px solid #DE1819', paddingBottom: 4 };
