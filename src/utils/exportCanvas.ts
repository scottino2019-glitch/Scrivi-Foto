import type { ExportFormat, TextLayer } from '../types/editor';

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

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Impossibile caricare immagine per esportazione.'));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export async function renderPhotoToCanvas(
  imageSrc: string,
  layers: TextLayer[],
  photoDim: number
): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const img = await loadImage(imageSrc);
  const maxDimension = 4096;
  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    const ratio = Math.min(maxDimension / targetWidth, maxDimension / targetHeight);
    targetWidth = Math.round(targetWidth * ratio);
    targetHeight = Math.round(targetHeight * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Contesto canvas non disponibile.');
  }

  // Draw base image
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Optional dark scrim overlay for readability
  if (photoDim > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.75, photoDim / 100)})`;
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.restore();
  }

  // Draw each text layer in order
  for (const layer of layers) {
    const rawText = layer.uppercase ? layer.text.toUpperCase() : layer.text;
    if (!rawText.trim()) continue;

    const lines = rawText.split('\n');
    const fontSizePx = (layer.fontSize / 1000) * targetWidth;
    const lineHeightPx = fontSizePx * 1.22;
    const letterSpacingPx = layer.letterSpacing * fontSizePx;

    ctx.save();
    ctx.globalAlpha = layer.opacity;

    const centerX = (layer.x / 100) * targetWidth;
    const centerY = (layer.y / 100) * targetHeight;

    ctx.translate(centerX, centerY);
    ctx.rotate((layer.rotation * Math.PI) / 180);

    const fontWeight = layer.fontWeight === 'bold' ? '700' : '400';
    const fontStyle = layer.fontStyle === 'italic' ? 'italic' : 'normal';
    ctx.font = `${fontStyle} ${fontWeight} ${fontSizePx}px ${layer.fontFamily}`;
    ctx.textBaseline = 'middle';

    // Apply letter spacing if supported on modern Canvas2D
    if ('letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${letterSpacingPx}px`;
    }

    // Measure block width across all lines
    const lineWidths = lines.map((line) => {
      const m = ctx.measureText(line || ' ');
      return m.width;
    });
    const maxLineWidth = Math.max(...lineWidths, fontSizePx * 0.5);
    const totalHeight = lines.length * lineHeightPx;

    // Draw background box if selected
    if (layer.effect === 'box') {
      const padX = fontSizePx * 0.42;
      const padY = fontSizePx * 0.24;
      const radius = fontSizePx * 0.22;
      ctx.save();
      ctx.fillStyle = hexToRgba(layer.boxColor, layer.boxOpacity);
      drawRoundedRect(
        ctx,
        -maxLineWidth / 2 - padX,
        -totalHeight / 2 - padY,
        maxLineWidth + padX * 2,
        totalHeight + padY * 2,
        radius
      );
      ctx.fill();
      ctx.restore();
    }

    // Configure text alignment relative to centered box
    let textX = 0;
    if (layer.align === 'left') {
      ctx.textAlign = 'left';
      textX = -maxLineWidth / 2;
    } else if (layer.align === 'right') {
      ctx.textAlign = 'right';
      textX = maxLineWidth / 2;
    } else {
      ctx.textAlign = 'center';
      textX = 0;
    }

    const startY = -totalHeight / 2 + lineHeightPx / 2;

    lines.forEach((line, idx) => {
      const yPos = startY + idx * lineHeightPx;

      if (layer.effect === 'shadow') {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = fontSizePx * 0.24;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = fontSizePx * 0.06;
        ctx.fillStyle = layer.color;
        ctx.fillText(line, textX, yPos);
        ctx.restore();
      } else if (layer.effect === 'outline') {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(2, fontSizePx * 0.09);
        ctx.strokeStyle =
          layer.color.toLowerCase() === '#111111' || layer.color.toLowerCase() === '#000000'
            ? '#FFFFFF'
            : '#111111';
        ctx.strokeText(line, textX, yPos);
        ctx.fillStyle = layer.color;
        ctx.fillText(line, textX, yPos);
        ctx.restore();
      } else {
        ctx.fillStyle = layer.color;
        ctx.fillText(line, textX, yPos);
      }
    });

    ctx.restore();
  }

  return canvas;
}

export async function downloadExportedPhoto(
  imageSrc: string,
  layers: TextLayer[],
  photoDim: number,
  format: ExportFormat,
  filenameBase = 'scrivifoto'
): Promise<void> {
  const canvas = await renderPhotoToCanvas(imageSrc, layers, photoDim);
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpeg' ? 0.94 : undefined;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Impossibile generare il file immagine.'));
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filenameBase}-${Date.now()}.${format === 'jpeg' ? 'jpg' : 'png'}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        resolve();
      },
      mime,
      quality
    );
  });
}

export async function copyExportedPhotoToClipboard(
  imageSrc: string,
  layers: TextLayer[],
  photoDim: number
): Promise<void> {
  const canvas = await renderPhotoToCanvas(imageSrc, layers, photoDim);
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error('Impossibile generare immagine.'));
        return;
      }
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        resolve();
      } catch (err) {
        reject(err);
      }
    }, 'image/png');
  });
}
