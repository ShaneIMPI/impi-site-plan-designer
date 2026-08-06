import React from 'react';
import { Group, Circle, Rect, Line, Text, RegularPolygon } from 'react-konva';

// Renders a clean, simple architectural/safety-plan style vector icon for a symbol,
// sized to (width, height) in on-screen pixels. Kept intentionally simple/schematic
// rather than illustrative, matching professional site plan conventions.
export default function SymbolIcon({ type, width, height, color = '#231F20', fill }) {
  const w = width;
  const h = height;

  switch (type) {
    case 'fire_extinguisher':
      return (
        <Group>
          <Circle x={w / 2} y={h / 2} radius={Math.min(w, h) / 2 - 1} fill="#fff" stroke={color} strokeWidth={2} />
          <Rect x={w * 0.42} y={h * 0.15} width={w * 0.16} height={h * 0.55} cornerRadius={3} fill={color} />
          <Rect x={w * 0.38} y={h * 0.65} width={w * 0.24} height={h * 0.12} cornerRadius={2} fill={color} />
        </Group>
      );
    case 'hose_reel':
      return (
        <Group>
          <Circle x={w / 2} y={h / 2} radius={Math.min(w, h) / 2 - 1} fill="#fff" stroke={color} strokeWidth={2} />
          <Circle x={w / 2} y={h / 2} radius={Math.min(w, h) / 4} stroke={color} strokeWidth={2} />
          <Circle x={w / 2} y={h / 2} radius={2} fill={color} />
        </Group>
      );
    case 'hydrant':
      return (
        <Group>
          <Rect x={0} y={0} width={w} height={h} fill="#fff" stroke={color} strokeWidth={2} cornerRadius={3} />
          <Rect x={w * 0.35} y={h * 0.15} width={w * 0.3} height={h * 0.6} fill={color} cornerRadius={2} />
          <Line points={[w * 0.15, h * 0.35, w * 0.85, h * 0.35]} stroke={color} strokeWidth={3} />
        </Group>
      );
    case 'assembly_point':
      return (
        <Group>
          <Rect x={0} y={0} width={w} height={h} fill="#E8F5E9" stroke={color} strokeWidth={2} cornerRadius={3} />
          <Circle x={w / 2} y={h * 0.35} radius={Math.min(w, h) * 0.15} fill={color} />
          <Line points={[w * 0.3, h * 0.9, w * 0.5, h * 0.5, w * 0.7, h * 0.9]} stroke={color} strokeWidth={3} lineCap="round" />
        </Group>
      );
    case 'medical_point':
      return (
        <Group>
          <Rect x={0} y={0} width={w} height={h} fill="#E3F2FD" stroke={color} strokeWidth={2} cornerRadius={3} />
          <Rect x={w * 0.42} y={h * 0.2} width={w * 0.16} height={h * 0.6} fill={color} />
          <Rect x={w * 0.2} y={h * 0.42} width={w * 0.6} height={h * 0.16} fill={color} />
        </Group>
      );
    case 'exit_route':
      return (
        <Group>
          <Line points={[0, h / 2, w * 0.8, h / 2]} stroke={color} strokeWidth={4} />
          <Line points={[w * 0.8, h / 2 - 8, w, h / 2, w * 0.8, h / 2 + 8]} stroke={color} strokeWidth={4} lineCap="round" lineJoin="round" closed={false} />
        </Group>
      );
    case 'table':
      return <Rect x={0} y={0} width={w} height={h} fill={fill || '#F5F0E8'} stroke={color} strokeWidth={2} cornerRadius={2} />;
    case 'bench':
      return <Rect x={0} y={0} width={w} height={h} fill="#D7CCC8" stroke={color} strokeWidth={1.5} cornerRadius={2} />;
    case 'umbrella':
      return (
        <Group>
          <RegularPolygon x={w / 2} y={h * 0.4} sides={8} radius={Math.min(w, h) * 0.4} fill="#EFEBE9" stroke={color} strokeWidth={2} />
          <Line points={[w / 2, h * 0.4, w / 2, h]} stroke={color} strokeWidth={2} />
        </Group>
      );
    case 'gazebo':
      return (
        <Group>
          <Rect x={w * 0.08} y={h * 0.3} width={w * 0.84} height={h * 0.65} fill="#fff" stroke={color} strokeWidth={2} />
          <Line points={[0, h * 0.3, w / 2, 0, w, h * 0.3]} closed stroke={color} strokeWidth={2} fill="#EFEBE9" />
        </Group>
      );
    case 'marquee': {
      // When stretched long (stretch tent style), draw multiple ridge peaks along
      // the length so it reads correctly instead of one peak awkwardly stretched wide.
      const aspectRatio = w / h;
      const numPeaks = aspectRatio > 1.8 ? Math.max(2, Math.round(aspectRatio / 1.3)) : 1;
      const peakWidth = w / numPeaks;
      const peaks = [];
      for (let i = 0; i < numPeaks; i++) {
        const px0 = i * peakWidth;
        peaks.push(
          <Line
            key={i}
            points={[px0, h * 0.25, px0 + peakWidth / 2, h * 0.02, px0 + peakWidth, h * 0.25]}
            stroke={color}
            strokeWidth={1.5}
            fill="#EFEBE9"
            closed
          />
        );
        if (i > 0) {
          peaks.push(<Line key={`v${i}`} points={[px0, h * 0.25, px0, h * 0.95]} stroke={color} strokeWidth={1} />);
        }
      }
      return (
        <Group>
          <Rect x={w * 0.02} y={h * 0.25} width={w * 0.96} height={h * 0.7} fill="#fff" stroke={color} strokeWidth={2} />
          {peaks}
        </Group>
      );
    }
    case 'stage':
      return (
        <Group>
          <Rect x={0} y={0} width={w} height={h} fill="#231F20" stroke={color} strokeWidth={2} />
          <Text text="STAGE" x={0} y={h / 2 - 6} width={w} align="center" fontSize={11} fill="#fff" fontStyle="bold" />
        </Group>
      );
    default:
      return <Rect x={0} y={0} width={w} height={h} fill="#ccc" stroke={color} strokeWidth={1} />;
  }
}
