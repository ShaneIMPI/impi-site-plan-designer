import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Stage, Layer, Rect, Image as KonvaImage, Line, Circle, Text, Transformer, Group } from 'react-konva';
import useImage from 'use-image';
import SymbolIcon from './SymbolIcon';
import CustomSymbolImage from './CustomSymbolImage';

// Real-world size conversion helpers:
// pixelsPerMetre is derived from scale calibration (two clicked points + entered real distance)

function BackgroundImage({ src, width, height }) {
  const [img] = useImage(src, 'anonymous');
  if (!img) return null;
  return <KonvaImage image={img} width={width} height={height} listening={false} opacity={0.85} />;
}

function CanvasObject({ obj, isSelected, onSelect, onChange, pixelsPerMetre }) {
  const shapeRef = useRef();
  const trRef = useRef();

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  const handleDragEnd = (e) => {
    onChange({ ...obj, x: e.target.x(), y: e.target.y() });
  };

  const handleTransformEnd = () => {
    const node = shapeRef.current;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    onChange({
      ...obj,
      x: node.x(),
      y: node.y(),
      width: Math.max(10, obj.width * scaleX),
      height: Math.max(10, obj.height * scaleY),
      rotation: node.rotation(),
    });
  };

  if (obj.kind === 'symbol') {
    return (
      <>
        <Group
          ref={shapeRef}
          x={obj.x}
          y={obj.y}
          width={obj.width}
          height={obj.height}
          rotation={obj.rotation || 0}
          draggable
          onClick={() => onSelect(obj.id)}
          onTap={() => onSelect(obj.id)}
          onDragEnd={handleDragEnd}
          onTransformEnd={handleTransformEnd}
        >
          {obj.isCustom ? (
            <CustomSymbolImage src={obj.imageDataUrl} width={obj.width} height={obj.height} />
          ) : (
            <SymbolIcon type={obj.symbolType} width={obj.width} height={obj.height} color={obj.color} fill={obj.fill} />
          )}
        </Group>
        {isSelected && (
          <Transformer
            ref={trRef}
            rotateEnabled
            keepRatio={false}
            enabledAnchors={['top-left', 'top-center', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right']}
            anchorSize={8}
            borderStroke="#DE1819"
          />
        )}
      </>
    );
  }

  // Labeled block (custom area, can contain nested symbols/blocks visually)
  const realW = (obj.width / pixelsPerMetre).toFixed(1);
  const realH = (obj.height / pixelsPerMetre).toFixed(1);

  return (
    <>
      <Group
        ref={shapeRef}
        x={obj.x}
        y={obj.y}
        width={obj.width}
        height={obj.height}
        rotation={obj.rotation || 0}
        draggable
        onClick={() => onSelect(obj.id)}
        onTap={() => onSelect(obj.id)}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
      >
        <Rect
          width={obj.width}
          height={obj.height}
          stroke={obj.color || '#DE1819'}
          strokeWidth={2}
          dash={[8, 4]}
          fill={obj.fill || 'rgba(222,24,25,0.05)'}
        />
        <Text
          text={obj.label || 'Area'}
          fontSize={13}
          fontStyle="bold"
          fill={obj.color || '#DE1819'}
          x={4}
          y={4}
        />
      </Group>
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          keepRatio={false}
          enabledAnchors={['top-left', 'top-center', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right']}
          anchorSize={8}
          borderStroke="#DE1819"
        />
      )}
    </>
  );
}

export default function PlanCanvas({
  width,
  height,
  backgroundSrc,
  objects,
  setObjects,
  selectedId,
  setSelectedId,
  scaleState,
  setScaleState,
  calibrating,
  setCalibrating,
  pendingSymbolType,
  onSymbolPlaced,
  pendingCustomSymbolId,
  onCustomSymbolPlaced,
  drawingBlock,
  onBlockDrawn,
}) {
  const stageRef = useRef();
  const [calibPoints, setCalibPoints] = useState([]);
  const [drawStart, setDrawStart] = useState(null);
  const [drawCurrent, setDrawCurrent] = useState(null);

  const pixelsPerMetre = scaleState?.pixelsPerMetre || 10; // fallback default

  const handleStageClick = useCallback(
    (e) => {
      const stage = stageRef.current;
      const pos = stage.getPointerPosition();

      // Scale calibration mode: collect two points
      if (calibrating) {
        const newPoints = [...calibPoints, pos];
        setCalibPoints(newPoints);
        if (newPoints.length === 2) {
          const distPx = Math.hypot(newPoints[1].x - newPoints[0].x, newPoints[1].y - newPoints[0].y);
          setScaleState((prev) => ({ ...prev, pendingPoints: newPoints, pendingDistPx: distPx }));
          setCalibrating(false);
          setCalibPoints([]);
        }
        return;
      }

      // Placing a built-in symbol from the palette
      if (pendingSymbolType) {
        onSymbolPlaced(pendingSymbolType, pos);
        return;
      }

      // Placing a custom (user-uploaded) symbol from the library
      if (pendingCustomSymbolId) {
        onCustomSymbolPlaced(pendingCustomSymbolId, pos);
        return;
      }

      // Clicked empty space: deselect
      if (e.target === stage) {
        setSelectedId(null);
      }
    },
    [calibrating, calibPoints, pendingSymbolType, pendingCustomSymbolId]
  );

  const handleMouseDown = (e) => {
    if (drawingBlock && !drawStart) {
      const pos = stageRef.current.getPointerPosition();
      setDrawStart(pos);
      setDrawCurrent(pos);
    }
  };
  const handleMouseMove = () => {
    if (drawingBlock && drawStart) {
      setDrawCurrent(stageRef.current.getPointerPosition());
    }
  };
  const handleMouseUp = () => {
    if (drawingBlock && drawStart && drawCurrent) {
      const x = Math.min(drawStart.x, drawCurrent.x);
      const y = Math.min(drawStart.y, drawCurrent.y);
      const w = Math.abs(drawCurrent.x - drawStart.x);
      const h = Math.abs(drawCurrent.y - drawStart.y);
      if (w > 8 && h > 8) {
        onBlockDrawn({ x, y, width: w, height: h });
      }
      setDrawStart(null);
      setDrawCurrent(null);
    }
  };

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      onClick={handleStageClick}
      onTap={handleStageClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      style={{ cursor: calibrating ? 'crosshair' : drawingBlock ? 'crosshair' : (pendingSymbolType || pendingCustomSymbolId) ? 'copy' : 'default' }}
    >
      <Layer>
        <Rect x={0} y={0} width={width} height={height} fill="#ffffff" />
        {backgroundSrc && <BackgroundImage src={backgroundSrc} width={width} height={height} />}

        {objects.map((obj) => (
          <CanvasObject
            key={obj.id}
            obj={obj}
            isSelected={obj.id === selectedId}
            onSelect={setSelectedId}
            pixelsPerMetre={pixelsPerMetre}
            onChange={(updated) => {
              setObjects((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
            }}
          />
        ))}

        {/* Calibration point markers */}
        {calibPoints.map((p, i) => (
          <Circle key={i} x={p.x} y={p.y} radius={5} fill="#DE1819" />
        ))}
        {calibPoints.length === 2 && (
          <Line points={[calibPoints[0].x, calibPoints[0].y, calibPoints[1].x, calibPoints[1].y]} stroke="#DE1819" strokeWidth={2} dash={[6, 4]} />
        )}

        {/* Live block-drawing preview */}
        {drawStart && drawCurrent && (
          <Rect
            x={Math.min(drawStart.x, drawCurrent.x)}
            y={Math.min(drawStart.y, drawCurrent.y)}
            width={Math.abs(drawCurrent.x - drawStart.x)}
            height={Math.abs(drawCurrent.y - drawStart.y)}
            stroke="#DE1819"
            strokeWidth={2}
            dash={[8, 4]}
          />
        )}

        {/* Scale bar + text, bottom-left of canvas */}
        {scaleState?.ratioText && (
          <Group x={16} y={height - 40}>
            <Line points={[0, 10, 100, 10]} stroke="#231F20" strokeWidth={2} />
            <Line points={[0, 4, 0, 16]} stroke="#231F20" strokeWidth={2} />
            <Line points={[100, 4, 100, 16]} stroke="#231F20" strokeWidth={2} />
            <Text text={`SCALE ${scaleState.ratioText}`} x={0} y={20} fontSize={13} fontStyle="bold" fill="#231F20" />
          </Group>
        )}
      </Layer>
    </Stage>
  );
}
