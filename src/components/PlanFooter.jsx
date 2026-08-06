import React from 'react';

const IMPI_DETAILS = {
  companyName: 'IMPI RMS (Pty) Ltd t/a Amandla Protection Services',
  phone: '012 543 0640',
  email: 'info@impi-secure.co.za',
  website: 'www.impi-secure.co.za',
};

export default function PlanFooter({ widthPx, heightPx, editorName, editorEmail, logoSrc }) {
  return (
    <div style={{
      width: widthPx, height: heightPx, borderTop: '2px solid #DE1819',
      display: 'flex', alignItems: 'center', padding: '0 16px', boxSizing: 'border-box',
      background: '#fff', justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {logoSrc ? (
          <img src={logoSrc} alt="IMPI Logo" style={{ height: Math.max(24, heightPx * 0.6), objectFit: 'contain' }} />
        ) : (
          <div style={{ width: 40, height: Math.max(24, heightPx * 0.6), border: '1px dashed #bbb', fontSize: 8, color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>IMPI logo</div>
        )}
        <div style={{ fontSize: 11, lineHeight: 1.4, color: '#231F20' }}>
          <div style={{ fontWeight: 700 }}>{IMPI_DETAILS.companyName}</div>
          <div>{IMPI_DETAILS.phone} | {IMPI_DETAILS.email} | {IMPI_DETAILS.website}</div>
        </div>
      </div>
      <div style={{ fontSize: 11, color: '#555', textAlign: 'right' }}>
        <div>Drafted by: <strong>{editorName || '—'}</strong></div>
        <div>{editorEmail || ''}</div>
      </div>
    </div>
  );
}

export { IMPI_DETAILS };
