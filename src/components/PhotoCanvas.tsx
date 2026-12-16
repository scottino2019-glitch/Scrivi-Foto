import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Move, Trash2, Copy } from 'lucide-react';
import type { TextLayer } from '../types/editor';

interface PhotoCanvasProps {
  imageSrc: string;
  imageAlt: string;
  layers: TextLayer[];
  selectedLayerId: string | null;
  photoDim: number;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<TextLayer>) => void;
  onDeleteLayer: (id: string) => void;
  onDuplicateLayer: (id: string) => void;
  onDropImageFile: (file: File) => void;
  onTriggerUpload: () => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const PhotoCanvas: React.FC<PhotoCanvasProps> = ({
  imageSrc,
  imageAlt,
  layers,
  selectedLayerId,
  photoDim,
  onSelectLayer,
  onUpdateLayer,
  onDeleteLayer,
  onDuplicateLayer,
  onDropImageFile,
  onTriggerUpload,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState<number>(720);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ x: boolean; y: boolean }>({
    x: false,
    y: false,
  });
  const [isDragOverFile, setIsDragOverFile] = useState(false);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  const dragStateRef = useRef<{
    layerId: string;
    startClientX: number;
    startClientY: number;
    startLayerX: number;
    startLayerY: number;
    stageWidth: number;
    stageHeight: number;
  } | null>(null);

  useEffect(() => {
    setImageLoadFailed(false);
  }, [imageSrc]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setStageWidth(rect.width);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [imageSrc]);

  const handlePointerDownLayer = (e: React.PointerEvent<HTMLDivElement>, layer: TextLayer) => {
    if (editingLayerId === layer.id) return;
    e.stopPropagation();
    onSelectLayer(layer.id);

    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    dragStateRef.current = {
      layerId: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startLayerX: layer.x,
      startLayerY: layer.y,
      stageWidth: rect.width,
      stageHeight: rect.height,
    };
  };

  const handlePointerMoveLayer = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    const dxPct = ((e.clientX - drag.startClientX) / drag.stageWidth) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / drag.stageHeight) * 100;

    let nextX = Math.max(4, Math.min(96, drag.startLayerX + dxPct));
    let nextY = Math.max(4, Math.min(96, drag.startLayerY + dyPct));

    const snapX = Math.abs(nextX - 50) < 1.5;
    const snapY = Math.abs(nextY - 50) < 1.5;

    if (snapX) nextX = 50;
    if (snapY) nextY = 50;

    setSnapGuides({ x: snapX, y: snapY });
    onUpdateLayer(drag.layerId, {
      x: Math.round(nextX * 10) / 10,
      y: Math.round(nextY * 10) / 10,
    });
  };

  const handlePointerUpLayer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      dragStateRef.current = null;
      setSnapGuides({ x: false, y: false });
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragOverFile(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOverFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onDropImageFile(file);
    }
  };

  return (
    <div
      className="relative flex flex-1 flex-col items-center justify-center rounded-2xl bg-zinc-900 p-4 sm:p-6 lg:p-8 min-h-[420px] lg:min-h-[600px] overflow-hidden"
      onClick={() => {
        onSelectLayer(null);
        setEditingLayerId(null);
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Photo Stage */}
      <div
        ref={stageRef}
        className="relative inline-flex items-center justify-center overflow-hidden rounded-lg shadow-2xl max-w-full"
        onClick={(e) => {
          e.stopPropagation();
          onSelectLayer(null);
          setEditingLayerId(null);
        }}
      >
        {!imageLoadFailed ? (
          <img
            src={imageSrc}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            draggable={false}
            onLoad={() => {
              if (stageRef.current) {
                const rect = stageRef.current.getBoundingClientRect();
                if (rect.width > 0) setStageWidth(rect.width);
              }
            }}
            onError={() => setImageLoadFailed(true)}
            className="block max-h-[66vh] w-auto max-w-full object-contain select-none"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 bg-zinc-800 text-zinc-300 px-12 py-20 rounded-lg">
            <ImagePlus className="w-8 h-8 text-zinc-400" />
            <p className="text-sm font-medium">Impossibile visualizzare questa foto</p>
            <button
              type="button"
              onClick={onTriggerUpload}
              className="px-4 py-2 text-xs font-medium bg-white text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors"
            >
              Scegli un&apos;altra foto
            </button>
          </div>
        )}

        {/* Photo Dark Scrim Overlay */}
        {photoDim > 0 && !imageLoadFailed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: `rgba(0, 0, 0, ${Math.min(0.75, photoDim / 100)})` }}
          />
        )}

        {/* Center Alignment Guides */}
        {snapGuides.x && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-blue-500/80 z-30"
          />
        )}
        {snapGuides.y && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-blue-500/80 z-30"
          />
        )}

        {/* Text Layers */}
        {!imageLoadFailed &&
          layers.map((layer) => {
            const isSelected = layer.id === selectedLayerId;
            const isEditing = editingLayerId === layer.id;
            const fontSizePx = Math.max(10, (layer.fontSize / 1000) * stageWidth);
            const padX = fontSizePx * 0.42;
            const padY = fontSizePx * 0.24;
            const boxRadius = fontSizePx * 0.22;

            const outlineColor =
              layer.color.toLowerCase() === '#111111' || layer.color.toLowerCase() === '#000000'
                ? '#FFFFFF'
                : '#111111';

            const displayText = layer.uppercase ? layer.text.toUpperCase() : layer.text;

            const textStyle: React.CSSProperties = {
              fontFamily: layer.fontFamily,
              fontSize: `${fontSizePx}px`,
              lineHeight: 1.22,
              fontWeight: layer.fontWeight === 'bold' ? 700 : 400,
              fontStyle: layer.fontStyle,
              color: layer.color,
              textAlign: layer.align,
              letterSpacing: `${layer.letterSpacing}em`,
              whiteSpace: 'pre-wrap',
              backgroundColor:
                layer.effect === 'box' ? hexToRgba(layer.boxColor, layer.boxOpacity) : 'transparent',
              padding: layer.effect === 'box' ? `${padY}px ${padX}px` : '0px',
              borderRadius: layer.effect === 'box' ? `${boxRadius}px` : '0px',
              textShadow:
                layer.effect === 'shadow'
                  ? `0 ${fontSizePx * 0.06}px ${fontSizePx * 0.24}px rgba(0, 0, 0, 0.55)`
                  : 'none',
              WebkitTextStroke:
                layer.effect === 'outline'
                  ? `${Math.max(1, fontSizePx * 0.09)}px ${outlineColor}`
                  : undefined,
              paintOrder: layer.effect === 'outline' ? 'stroke fill' : undefined,
            };

            return (
              <div
                key={layer.id}
                style={{
                  left: `${layer.x}%`,
                  top: `${layer.y}%`,
                  opacity: layer.opacity,
                  transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)`,
                }}
                onPointerDown={(e) => handlePointerDownLayer(e, layer)}
                onPointerMove={handlePointerMoveLayer}
                onPointerUp={handlePointerUpLayer}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onSelectLayer(layer.id);
                  setEditingLayerId(layer.id);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectLayer(layer.id);
                }}
                className={`absolute z-20 cursor-grab active:cursor-grabbing touch-none transition-shadow duration-150 ${
                  isSelected
                    ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-transparent rounded-sm'
                    : 'hover:ring-1 hover:ring-white/50 rounded-sm'
                }`}
              >
                {isEditing ? (
                  <textarea
                    autoFocus
                    value={layer.text}
                    onChange={(e) => onUpdateLayer(layer.id, { text: e.target.value })}
                    onBlur={() => setEditingLayerId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setEditingLayerId(null);
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                    rows={Math.max(1, layer.text.split('\n').length)}
                    style={{
                      ...textStyle,
                      minWidth: `${Math.max(120, fontSizePx * 4)}px`,
                    }}
                    className="bg-black/25 outline-none resize-none rounded px-1"
                  />
                ) : (
                  <div style={textStyle} className="min-w-[24px] min-h-[1em]">
                    {displayText || (
                      <span className="opacity-50 italic text-base">Testo vuoto</span>
                    )}
                  </div>
                )}

                {/* Quick floating actions when selected and not editing */}
                {isSelected && !isEditing && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    style={{ transform: `rotate(${-layer.rotation}deg)` }}
                    className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-lg bg-zinc-950/90 px-1.5 py-1 text-white shadow-lg border border-white/10 whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1 px-1.5 text-[11px] text-zinc-300 select-none">
                      <Move className="w-3 h-3" />
                      Trascina
                    </span>
                    <button
                      type="button"
                      title="Duplica testo"
                      onClick={() => onDuplicateLayer(layer.id)}
                      className="p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Elimina testo"
                      onClick={() => onDeleteLayer(layer.id)}
                      className="p-1.5 rounded hover:bg-rose-500/80 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Subtle helper bar at bottom of dark stage */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-400">
        <span>Trascina il testo per spostarlo</span>
        <span aria-hidden="true">·</span>
        <span>Doppio clic sul testo per modificarlo direttamente</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTriggerUpload();
          }}
          className="text-zinc-200 underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
        >
          Oppure trascina una foto qui
        </button>
      </div>

      {/* Drag & drop overlay */}
      {isDragOverFile && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-zinc-950/85 backdrop-blur-xs border-2 border-dashed border-blue-500 rounded-2xl pointer-events-none">
          <ImagePlus className="w-10 h-10 text-blue-400" />
          <p className="text-base font-medium text-white">Rilascia la foto per aprirla</p>
        </div>
      )}
    </div>
  );
};
