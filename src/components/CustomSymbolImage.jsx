import React from 'react';
import { Image as KonvaImage } from 'react-konva';
import useImage from 'use-image';

// Renders a user-uploaded custom symbol (signage, specific furniture photo, gazebo
// photo, etc.) at whatever width/height it's been placed/resized to.
export default function CustomSymbolImage({ src, width, height }) {
  const [img] = useImage(src, 'anonymous');
  if (!img) return null;
  return <KonvaImage image={img} width={width} height={height} />;
}
