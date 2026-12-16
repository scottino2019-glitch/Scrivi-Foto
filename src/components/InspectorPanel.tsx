import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Crosshair,
  Italic,
  Layers,
  Plus,
  RotateCcw,
  Trash2,
  Type,
} from 'lucide-react';
import { COLOR_SWATCHES, FONT_OPTIONS } from '../data/presets';
import type { ExportFormat, TextEffectStyle, TextLayer } from '../types/editor';

interface InspectorPanelProps {
  layers: TextLayer[];
  selectedLayer: TextLayer | null;
  photoDim: number;
  exportFormat: ExportFormat;
  onSelectLayer: (id: string) => void;
  onAddLayer: () => void;
  onUpdateLayer: (id: string, patch: Partial<TextLayer>) => void;
  onDeleteLayer: (id: string) => void;
  onChangePhotoDim: (val: number) => void;
  onChangeExportFormat: (fmt: ExportFormat) => void;
}

const EFFECT_OPTIONS: { id: TextEffectStyle; label: string }[] = [
  { id: 'none', label: 'Nessuno' },
  { id: 'shadow', label: 'Ombra' },
  { id: 'outline', label: 'Contorno' },
  { id: 'box', label: 'Riquadro' },
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  layers,
  selectedLayer,
  photoDim,
  exportFormat,
  onSelectLayer,
  onAddLayer,
  onUpdateLayer,
  onDeleteLayer,
  onChangePhotoDim,
  onChangeExportFormat,
}) => {
  return (
    <aside className="w-full lg:w-[372px] shrink-0 bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col gap-6">
      {/* Layers Header & Quick Switcher */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <Layers className="w-4 h-4 text-zinc-500" />
            <span>Livelli di testo</span>
            <span className="text-xs font-normal text-zinc-400 tabular-nums">({layers.length})</span>
          </div>
          <button
            type="button"
            onClick={onAddLayer}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nuovo testo
          </button>
        </div>

        {layers.length > 0 ? (
          <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-0.5">
            {layers.map((layer, index) => {
              const active = selectedLayer?.id === layer.id;
              const preview = layer.text.trim() || 'Testo vuoto';
              return (
                <div
                  key={layer.id}
                  onClick={() => onSelectLayer(layer.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectLayer(layer.id);
                    }
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-950 border border-blue-200'
                      : 'bg-zinc-50 text-zinc-700 border border-transparent hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                      {index + 1}.
                    </span>
                    <span className="truncate font-medium">{preview}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Elimina livello"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteLayer(layer.id);
                    }}
                    className="p-1 text-zinc-400 hover:text-rose-600 rounded transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-zinc-500 py-2">
            Nessun testo sulla foto. Clicca &ldquo;Nuovo testo&rdquo; per iniziare.
          </p>
        )}
      </div>

      <hr className="border-zinc-100" />

      {/* Active Layer Controls */}
      {selectedLayer ? (
        <div className="flex flex-col gap-5">
          {/* Text Content */}
          <div>
            <label
              htmlFor="layer-text-input"
              className="block text-xs font-medium text-zinc-600 mb-1.5"
            >
              Contenuto del testo
            </label>
            <textarea
              id="layer-text-input"
              rows={2}
              value={selectedLayer.text}
              placeholder="Scrivi qui..."
              onChange={(e) => onUpdateLayer(selectedLayer.id, { text: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:border-blue-600 focus:outline-none transition-colors resize-y"
            />

            {/* Formatting toggles */}
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg">
                <button
                  type="button"
                  title="Grassetto"
                  onClick={() =>
                    onUpdateLayer(selectedLayer.id, {
                      fontWeight: selectedLayer.fontWeight === 'bold' ? 'normal' : 'bold',
                    })
                  }
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    selectedLayer.fontWeight === 'bold'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Corsivo"
                  onClick={() =>
                    onUpdateLayer(selectedLayer.id, {
                      fontStyle: selectedLayer.fontStyle === 'italic' ? 'normal' : 'italic',
                    })
                  }
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    selectedLayer.fontStyle === 'italic'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Tutto maiuscolo"
                  onClick={() =>
                    onUpdateLayer(selectedLayer.id, {
                      uppercase: !selectedLayer.uppercase,
                    })
                  }
                  className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    selectedLayer.uppercase
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  AA
                </button>
              </div>

              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg">
                <button
                  type="button"
                  title="Allinea a sinistra"
                  onClick={() => onUpdateLayer(selectedLayer.id, { align: 'left' })}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    selectedLayer.align === 'left'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <AlignLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Allinea al centro"
                  onClick={() => onUpdateLayer(selectedLayer.id, { align: 'center' })}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    selectedLayer.align === 'center'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <AlignCenter className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Allinea a destra"
                  onClick={() => onUpdateLayer(selectedLayer.id, { align: 'right' })}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    selectedLayer.align === 'right'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <AlignRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Font Family Selector */}
          <div>
            <span className="block text-xs font-medium text-zinc-600 mb-2">Carattere</span>
            <div className="grid grid-cols-2 gap-2">
              {FONT_OPTIONS.map((font) => {
                const isSelected = selectedLayer.fontFamily === font.family;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => onUpdateLayer(selectedLayer.id, { fontFamily: font.family })}
                    className={`flex flex-col items-start px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    <span
                      style={{ fontFamily: font.family }}
                      className="text-base leading-tight truncate w-full"
                    >
                      {font.previewText}
                    </span>
                    <span className="text-[11px] text-zinc-500 mt-0.5 truncate w-full">
                      {font.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Swatches + Custom Color */}
          <div>
            <span className="block text-xs font-medium text-zinc-600 mb-2">Colore testo</span>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_SWATCHES.map((swatch) => {
                const active = selectedLayer.color.toLowerCase() === swatch.value.toLowerCase();
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    title={swatch.label}
                    onClick={() => onUpdateLayer(selectedLayer.id, { color: swatch.value })}
                    style={{ backgroundColor: swatch.value }}
                    className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-blue-600 ring-offset-2 scale-105 border-zinc-300'
                        : 'border-zinc-300 hover:scale-105'
                    }`}
                  />
                );
              })}
              <label
                title="Scegli colore personalizzato"
                className="relative flex items-center justify-center w-7 h-7 rounded-full border border-dashed border-zinc-400 text-xs font-medium text-zinc-600 hover:border-zinc-700 cursor-pointer overflow-hidden"
              >
                <span aria-hidden="true">+</span>
                <input
                  type="color"
                  value={selectedLayer.color}
                  onChange={(e) => onUpdateLayer(selectedLayer.id, { color: e.target.value })}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Size, Rotation, Opacity Sliders */}
          <div className="flex flex-col gap-3.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-zinc-600">Dimensione</span>
                <span className="text-zinc-500 tabular-nums">{selectedLayer.fontSize}</span>
              </div>
              <input
                type="range"
                min={18}
                max={160}
                value={selectedLayer.fontSize}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { fontSize: Number(e.target.value) })
                }
                className="w-full studio-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-zinc-600">Rotazione</span>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 tabular-nums">{selectedLayer.rotation}°</span>
                  {selectedLayer.rotation !== 0 && (
                    <button
                      type="button"
                      title="Azzera rotazione"
                      onClick={() => onUpdateLayer(selectedLayer.id, { rotation: 0 })}
                      className="text-blue-600 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                value={selectedLayer.rotation}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { rotation: Number(e.target.value) })
                }
                className="w-full studio-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-zinc-600">Opacità</span>
                <span className="text-zinc-500 tabular-nums">
                  {Math.round(selectedLayer.opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={100}
                value={Math.round(selectedLayer.opacity * 100)}
                onChange={(e) =>
                  onUpdateLayer(selectedLayer.id, { opacity: Number(e.target.value) / 100 })
                }
                className="w-full studio-slider"
              />
            </div>
          </div>

          {/* Readability / Effect */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-zinc-600">Leggibilità</span>
              <button
                type="button"
                onClick={() => onUpdateLayer(selectedLayer.id, { x: 50, y: 50 })}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline cursor-pointer"
              >
                <Crosshair className="w-3 h-3" />
                Centra testo
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 rounded-lg">
              {EFFECT_OPTIONS.map((opt) => {
                const active = selectedLayer.effect === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateLayer(selectedLayer.id, { effect: opt.id })}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {selectedLayer.effect === 'box' && (
              <div className="mt-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                  <span>Sfondo</span>
                  <input
                    type="color"
                    value={selectedLayer.boxColor}
                    onChange={(e) => onUpdateLayer(selectedLayer.id, { boxColor: e.target.value })}
                    className="w-6 h-6 rounded border border-zinc-300 cursor-pointer"
                  />
                </label>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-xs text-zinc-500">Opacità</span>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={Math.round(selectedLayer.boxOpacity * 100)}
                    onChange={(e) =>
                      onUpdateLayer(selectedLayer.id, { boxOpacity: Number(e.target.value) / 100 })
                    }
                    className="w-full studio-slider"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="py-6 text-center flex flex-col items-center gap-2 text-zinc-500">
          <Type className="w-6 h-6 text-zinc-400" />
          <p className="text-sm font-medium text-zinc-700">Seleziona un testo sulla foto</p>
          <p className="text-xs text-zinc-500 max-w-[240px]">
            Clicca su una scritta per cambiarne carattere, colore e dimensione, oppure aggiungine una nuova.
          </p>
        </div>
      )}

      <hr className="border-zinc-100" />

      {/* Photo Dimming & Export Format */}
      <div className="flex flex-col gap-4">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-zinc-600">Velo scuro sulla foto</span>
            <span className="text-zinc-500 tabular-nums">{photoDim}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            value={photoDim}
            onChange={(e) => onChangePhotoDim(Number(e.target.value))}
            className="w-full studio-slider"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-zinc-600">Formato file</span>
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
            <button
              type="button"
              onClick={() => onChangeExportFormat('png')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                exportFormat === 'png'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              PNG
            </button>
            <button
              type="button"
              onClick={() => onChangeExportFormat('jpeg')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                exportFormat === 'jpeg'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              JPG
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
