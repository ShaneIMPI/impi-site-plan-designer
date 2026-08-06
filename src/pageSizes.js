// Landscape page sizes at 300 DPI (for PNG export) and in mm/points (for PDF export)
// 1 inch = 25.4mm. At 300 DPI: px = mm / 25.4 * 300

const mmToPx300 = (mm) => Math.round((mm / 25.4) * 300);

export const PAGE_SIZES = {
  A4: {
    label: 'A4 Landscape',
    widthMm: 297,
    heightMm: 210,
    widthPx300: mmToPx300(297), // 3508
    heightPx300: mmToPx300(210), // 2481
  },
  A3: {
    label: 'A3 Landscape',
    widthMm: 420,
    heightMm: 297,
    widthPx300: mmToPx300(420), // 4961
    heightPx300: mmToPx300(297), // 3508
  },
  A1: {
    label: 'A1 Landscape',
    widthMm: 841,
    heightMm: 594,
    widthPx300: mmToPx300(841), // 9933
    heightPx300: mmToPx300(594), // 7016
  },
};

// Editor working canvas is always rendered at a fixed on-screen scale (e.g. A3 proportions
// shown at a manageable screen size), then exported at full print resolution.
// We use A3 landscape proportions as the working "page" shape for all sizes, since the
// layout (sidebar width, footer height) is defined proportionally and scales cleanly to
// A4 or A1 at export time.
export const WORKING_WIDTH = 1400; // on-screen editing canvas width in px
export const WORKING_HEIGHT = Math.round(WORKING_WIDTH * (PAGE_SIZES.A3.heightMm / PAGE_SIZES.A3.widthMm));

// Layout proportions (fractions of total page width/height)
export const LAYOUT = {
  sidebarWidthFraction: 0.22, // right sidebar width as fraction of page width
  footerHeightFraction: 0.09, // footer height as fraction of page height
};
