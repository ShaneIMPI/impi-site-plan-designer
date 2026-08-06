// Symbol library for the site plan designer.
// Each symbol has: id, label, category, defaultSizeM (real-world default size in metres),
// and a "shape" descriptor used by SymbolIcon.jsx to render a clean vector icon.

export const CATEGORIES = {
  FIRE: 'Fire Safety',
  EMERGENCY: 'Emergency',
  FURNITURE: 'Furniture',
  STRUCTURE: 'Structures',
  CUSTOM: 'Custom Areas',
};

export const SYMBOL_LIBRARY = [
  {
    type: 'fire_extinguisher',
    label: 'Fire Extinguisher',
    category: CATEGORIES.FIRE,
    defaultSizeM: { w: 0.6, h: 0.6 },
    color: '#DE1819',
    fixedIconSize: true, // point marker — drawn at a legible fixed size, not true footprint scale
    iconSizePx: 28,
  },
  {
    type: 'hose_reel',
    label: 'Hose Reel',
    category: CATEGORIES.FIRE,
    defaultSizeM: { w: 0.8, h: 0.8 },
    color: '#DE1819',
    fixedIconSize: true,
    iconSizePx: 28,
  },
  {
    type: 'hydrant',
    label: 'Fire Hydrant',
    category: CATEGORIES.FIRE,
    defaultSizeM: { w: 0.6, h: 0.6 },
    color: '#DE1819',
    fixedIconSize: true,
    iconSizePx: 28,
  },
  {
    type: 'assembly_point',
    label: 'Assembly Point',
    category: CATEGORIES.EMERGENCY,
    defaultSizeM: { w: 2, h: 2 },
    color: '#2E8B57',
    fixedIconSize: true,
    iconSizePx: 34,
  },
  {
    type: 'medical_point',
    label: 'Medical Point',
    category: CATEGORIES.EMERGENCY,
    defaultSizeM: { w: 3, h: 3 },
    color: '#1565C0',
    fixedIconSize: true,
    iconSizePx: 34,
  },
  {
    type: 'exit_route',
    label: 'Exit Route',
    category: CATEGORIES.EMERGENCY,
    defaultSizeM: { w: 3, h: 0.5 },
    color: '#2E8B57',
    // Exit routes are directional arrows drawn along the actual escape path length,
    // so these DO stay true-to-scale (not a fixed icon).
  },
  {
    type: 'table',
    label: 'Table',
    category: CATEGORIES.FURNITURE,
    defaultSizeM: { w: 1.8, h: 0.8 },
    color: '#231F20',
    fill: '#F5F0E8', // light fill so it's visible against a white canvas
  },
  {
    type: 'bench',
    label: 'Bench',
    category: CATEGORIES.FURNITURE,
    defaultSizeM: { w: 1.5, h: 0.4 },
    color: '#231F20',
  },
  {
    type: 'umbrella',
    label: 'Umbrella',
    category: CATEGORIES.FURNITURE,
    defaultSizeM: { w: 2, h: 2 },
    color: '#231F20',
  },
  {
    type: 'gazebo',
    label: 'Gazebo',
    category: CATEGORIES.STRUCTURE,
    defaultSizeM: { w: 3, h: 3 },
    color: '#5B4636',
  },
  {
    type: 'marquee',
    label: 'Marquee Tent (5x5)',
    category: CATEGORIES.STRUCTURE,
    defaultSizeM: { w: 5, h: 5 },
    color: '#5B4636',
  },
  {
    type: 'stage',
    label: 'Stage',
    category: CATEGORIES.STRUCTURE,
    defaultSizeM: { w: 6, h: 4 },
    color: '#231F20',
  },
];

export function getSymbolDef(type) {
  return SYMBOL_LIBRARY.find((s) => s.type === type);
}
