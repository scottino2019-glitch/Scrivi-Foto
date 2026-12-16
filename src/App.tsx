/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, ImagePlus } from 'lucide-react';
import { InspectorPanel } from './components/InspectorPanel';
import { PhotoCanvas } from './components/PhotoCanvas';
import { SAMPLE_PHOTOS, createNewTextLayer } from './data/presets';
import type { ExportFormat, SamplePhoto, TextLayer } from './types/editor';
import { copyExportedPhotoToClipboard, downloadExportedPhoto } from './utils/exportCanvas';

function instantiateSampleLayers(sample: SamplePhoto): TextLayer[] {
  return sample.defaultLayers.map((layer, index) => ({
    ...layer,
    id: `sample_${sample.id}_${index}_${Date.now()}`,
  }));
}

export default function App() {
  const initialSample = SAMPLE_PHOTOS[0];
  const [imageSrc, setImageSrc] = useState<string>(initialSample.src);
  const [imageTitle, setImageTitle] = useState<string>(initialSample.title);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(initialSample.id);
  const [layers, setLayers] = useState<TextLayer[]>(() => instantiateSampleLayers(initialSample));
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(() => null);
  const [photoDim, setPhotoDim] = useState<number>(0);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  // Select initial starter layer on mount so controls are immediately usable
  useEffect(() => {
    if (layers.length > 0 && !selectedLayerId) {
      setSelectedLayerId(layers[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedbackMessage(msg);
    const timer = window.setTimeout(() => {
      setFeedbackMessage((current) => (current === msg ? null : current));
    }, 2800);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) ?? null,
    [layers, selectedLayerId]
  );

  const handleLoadImageFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        showFeedback('Seleziona un file immagine valido (JPG, PNG, WebP).');
        return;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      objectUrlRef.current = nextUrl;
      setImageSrc(nextUrl);
      setImageTitle(file.name.replace(/\.[^/.]+$/, '') || 'La tua foto');
      setActiveSampleId(null);
      setPhotoDim(0);

      // Keep existing layers if user already wrote text, otherwise add a clean starter
      setLayers((prev) => {
        if (prev.length > 0) return prev;
        const starter = createNewTextLayer();
        setSelectedLayerId(starter.id);
        return [starter];
      });
    },
    [showFeedback]
  );

  const handleSelectSample = useCallback((sample: SamplePhoto) => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    const nextLayers = instantiateSampleLayers(sample);
    setImageSrc(sample.src);
    setImageTitle(sample.title);
    setActiveSampleId(sample.id);
    setLayers(nextLayers);
    setSelectedLayerId(nextLayers[0]?.id ?? null);
    setPhotoDim(0);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleLoadImageFile(file);
    }
    e.target.value = '';
  };

  const handleAddLayer = useCallback(() => {
    const offset = (layers.length % 4) * 5;
    const newLayer = createNewTextLayer({
      x: 50,
      y: Math.min(82, 42 + offset),
    });
    setLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
  }, [layers.length]);

  const handleUpdateLayer = useCallback((id: string, patch: Partial<TextLayer>) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }, []);

  const handleDeleteLayer = useCallback(
    (id: string) => {
      setLayers((prev) => {
        const filtered = prev.filter((l) => l.id !== id);
        if (selectedLayerId === id) {
          setSelectedLayerId(filtered[filtered.length - 1]?.id ?? null);
        }
        return filtered;
      });
    },
    [selectedLayerId]
  );

  const handleDuplicateLayer = useCallback((id: string) => {
    setLayers((prev) => {
      const target = prev.find((l) => l.id === id);
      if (!target) return prev;
      const copy: TextLayer = {
        ...target,
        id: `layer_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        x: Math.min(92, target.x + 4),
        y: Math.min(92, target.y + 4),
      };
      setSelectedLayerId(copy.id);
      return [...prev, copy];
    });
  }, []);

  const handleReset = useCallback(() => {
    if (activeSampleId) {
      const sample = SAMPLE_PHOTOS.find((s) => s.id === activeSampleId);
      if (sample) {
        const nextLayers = instantiateSampleLayers(sample);
        setLayers(nextLayers);
        setSelectedLayerId(nextLayers[0]?.id ?? null);
        setPhotoDim(0);
        showFeedback('Impostazioni ripristinate.');
        return;
      }
    }
    const starter = createNewTextLayer();
    setLayers([starter]);
    setSelectedLayerId(starter.id);
    setPhotoDim(0);
    showFeedback('Testo ripristinato.');
  }, [activeSampleId, showFeedback]);

  const handleDownload = useCallback(async () => {
    setIsExporting(true);
    try {
      await downloadExportedPhoto(imageSrc, layers, photoDim, exportFormat, 'scrivifoto');
      showFeedback(`Foto scaricata in ${exportFormat === 'jpeg' ? 'JPG' : 'PNG'}.`);
    } catch {
      showFeedback('Errore durante la creazione del file.');
    } finally {
      setIsExporting(false);
    }
  }, [imageSrc, layers, photoDim, exportFormat, showFeedback]);

  const handleCopy = useCallback(async () => {
    setIsExporting(true);
    try {
      await copyExportedPhotoToClipboard(imageSrc, layers, photoDim);
      showFeedback('Immagine copiata negli appunti.');
    } catch {
      showFeedback('Copia non supportata su questo browser: usa Scarica.');
    } finally {
      setIsExporting(false);
    }
  }, [imageSrc, layers, photoDim, showFeedback]);

  // Keyboard nudging and delete shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (isTyping) return;

      if (e.key === 'Escape') {
        setSelectedLayerId(null);
        return;
      }

      if (!selectedLayerId) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteLayer(selectedLayerId);
        return;
      }

      const step = e.shiftKey ? 2 : 0.5;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const current = layers.find((l) => l.id === selectedLayerId);
        if (current) handleUpdateLayer(current.id, { x: Math.max(4, current.x - step) });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const current = layers.find((l) => l.id === selectedLayerId);
        if (current) handleUpdateLayer(current.id, { x: Math.min(96, current.x + step) });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const current = layers.find((l) => l.id === selectedLayerId);
        if (current) handleUpdateLayer(current.id, { y: Math.max(4, current.y - step) });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const current = layers.find((l) => l.id === selectedLayerId);
        if (current) handleUpdateLayer(current.id, { y: Math.min(96, current.y + step) });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLayerId, layers, handleDeleteLayer, handleUpdateLayer]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F3] text-zinc-900">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Top Bar Contract: Brand wordmark — 4 single-line links — 1 primary CTA */}
      <header className="bg-white border-b border-zinc-200 px-6 py-4">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => e.preventDefault()}
            className="font-display text-xl font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            ScriviFoto
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Carica foto
            </button>
            <button
              type="button"
              onClick={handleAddLayer}
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Aggiungi testo
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={isExporting}
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              Copia immagine
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="hover:text-zinc-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ripristina
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Salvataggio...' : `Scarica ${exportFormat.toUpperCase()}`}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Mobile quick actions strip (shown only below md where top nav hides) */}
        <div className="flex md:hidden items-center justify-between gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 text-xs font-medium bg-white border border-zinc-200 rounded-lg text-zinc-800 whitespace-nowrap shrink-0"
          >
            Carica foto
          </button>
          <button
            type="button"
            onClick={handleAddLayer}
            className="px-3 py-2 text-xs font-medium bg-white border border-zinc-200 rounded-lg text-zinc-800 whitespace-nowrap shrink-0"
          >
            Aggiungi testo
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-2 text-xs font-medium bg-white border border-zinc-200 rounded-lg text-zinc-800 whitespace-nowrap shrink-0"
          >
            Copia
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 text-xs font-medium bg-white border border-zinc-200 rounded-lg text-zinc-800 whitespace-nowrap shrink-0"
          >
            Ripristina
          </button>
        </div>

        {/* Workspace Grid: Photo Canvas Left, Inspector Right */}
        <div className="flex flex-col lg:flex-row items-stretch gap-6 min-w-0">
          <div className="flex-1 flex flex-col gap-4 min-w-0 max-w-full">
            <PhotoCanvas
              imageSrc={imageSrc}
              imageAlt={imageTitle}
              layers={layers}
              selectedLayerId={selectedLayerId}
              photoDim={photoDim}
              onSelectLayer={setSelectedLayerId}
              onUpdateLayer={handleUpdateLayer}
              onDeleteLayer={handleDeleteLayer}
              onDuplicateLayer={handleDuplicateLayer}
              onDropImageFile={handleLoadImageFile}
              onTriggerUpload={() => fileInputRef.current?.click()}
            />

            {/* Quick Photo Bar: Upload Your Own + Sample Gallery */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 w-full min-w-0">
              <div className="flex flex-wrap items-center gap-3 min-w-0 w-full">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-zinc-700" />
                  <span>Scegli dal dispositivo</span>
                </button>

                <span className="text-xs text-zinc-300 hidden sm:inline" aria-hidden="true">
                  |
                </span>

                <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                  <span className="text-xs font-medium text-zinc-500 whitespace-nowrap mr-0.5">
                    Foto di esempio:
                  </span>
                  {SAMPLE_PHOTOS.map((sample) => {
                    const isActive = activeSampleId === sample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleSelectSample(sample)}
                        className={`group flex items-center gap-2 pr-3 pl-1 py-1 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'border-blue-600 bg-blue-50/70 text-blue-950'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        <img
                          src={sample.src}
                          alt={sample.title}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-lg object-cover shrink-0"
                        />
                        <span>{sample.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {feedbackMessage && (
                <div
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700"
                >
                  <Check className="w-3.5 h-3.5 text-blue-600" />
                  <span>{feedbackMessage}</span>
                </div>
              )}
            </div>
          </div>

          <InspectorPanel
            layers={layers}
            selectedLayer={selectedLayer}
            photoDim={photoDim}
            exportFormat={exportFormat}
            onSelectLayer={setSelectedLayerId}
            onAddLayer={handleAddLayer}
            onUpdateLayer={handleUpdateLayer}
            onDeleteLayer={handleDeleteLayer}
            onChangePhotoDim={setPhotoDim}
            onChangeExportFormat={setExportFormat}
          />
        </div>
      </main>
    </div>
  );
}
