import { useEffect, useState } from 'react';

const FLORAL_SOURCE = '/assets/aistudio/flower_frame_1e4575b5.png';

function removeWhiteBackground(img: HTMLImageElement): HTMLCanvasElement {
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const total = width * height;

  // Mask: 1 = transparent background
  const bgMask = new Uint8Array(total);

  // 1. Gold line-art corners (top-right & bottom-left): key out all white/near-white
  // so enclosed petals inside the gold outlines also become transparent.
  const isGoldLineArtZone = (x: number, y: number) =>
    (x >= width * 0.45 && y <= height * 0.36) ||
    (x <= width * 0.55 && y >= height * 0.64);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isGoldLineArtZone(x, y)) continue;
      const idx = y * width + x;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);

      if (minC >= 244 && maxC - minC <= 18) {
        data[p + 3] = 0;
        bgMask[idx] = 1;
      } else if (minC >= 195 && maxC - minC <= 45) {
        const t = (244 - minC) / (244 - 195);
        data[p + 3] = Math.round(Math.max(0, Math.min(1, t)) * 255);
      }
    }
  }

  // 2. Painted floral corners (top-left & bottom-right):
  // Flood-fill from the open center canvas and perimeter white pixels so
  // painted cream/white jasmine & chamomile petals stay opaque.
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgCandidate = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    return minC >= 242 && maxC - minC <= 18;
  };

  const enqueue = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isBgCandidate(idx)) {
      queue[tail++] = idx;
    }
  };

  // Seed from image center and white border edges
  enqueue(Math.floor(width / 2), Math.floor(height / 2));
  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    bgMask[idx] = 1;
    data[idx * 4 + 3] = 0;

    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueue(x - 1, y);
    if (x + 1 < width) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y + 1 < height) enqueue(x, y + 1);
  }

  // Clear tiny enclosed pure-white gaps between leaves while keeping warm cream petals
  for (let i = 0; i < total; i++) {
    if (bgMask[i]) continue;
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    if (minC >= 250 && maxC - minC <= 6) {
      bgMask[i] = 1;
      data[p + 3] = 0;
    }
  }

  // 3. Soften 1px anti-aliased fringe pixels bordering the transparent background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (bgMask[idx] || isGoldLineArtZone(x, y)) continue;

      const touchesBg =
        bgMask[idx - 1] ||
        bgMask[idx + 1] ||
        bgMask[idx - width] ||
        bgMask[idx + width];
      if (!touchesBg) continue;

      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);

      if (minC >= 215 && maxC - minC <= 22) {
        const t = (244 - minC) / (244 - 215);
        data[p + 3] = Math.round(Math.max(0, Math.min(1, t)) * 255);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Botanical four-corner frame extracted from the floral artwork:
 * - Top-left & bottom-right: marigold, white jasmine, chamomile & olive foliage
 * - Top-right & bottom-left: delicate gold line-art botanicals
 */
export function FloralFrame() {
  const [transparentSrc, setTransparentSrc] = useState<string>('');
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = '';

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = FLORAL_SOURCE;

    img.onload = () => {
      if (!active) return;
      try {
        const canvas = removeWhiteBackground(img);
        canvas.toBlob((blob) => {
          if (!active) return;
          if (blob) {
            objectUrl = URL.createObjectURL(blob);
            setTransparentSrc(objectUrl);
          } else {
            setTransparentSrc(canvas.toDataURL('image/png'));
          }
        }, 'image/png');
      } catch {
        if (active) setTransparentSrc(FLORAL_SOURCE);
      }
    };

    img.onerror = () => {
      if (active) setImageFailed(true);
    };

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  if (imageFailed) {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
        aria-hidden="true"
      >
        <svg
          className="absolute top-0 left-0 w-44 h-44 text-[#516337]/30"
          viewBox="0 0 200 200"
          fill="none"
        >
          <path
            d="M12 180 C25 110, 60 55, 165 18"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="48" cy="48" r="18" fill="#c75b12" fillOpacity="0.25" />
          <circle cx="88" cy="28" r="12" fill="#ffffff" fillOpacity="0.6" />
        </svg>
        <svg
          className="absolute bottom-0 right-0 w-44 h-44 text-[#516337]/30 rotate-180"
          viewBox="0 0 200 200"
          fill="none"
        >
          <path
            d="M12 180 C25 110, 60 55, 165 18"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="48" cy="48" r="18" fill="#c75b12" fillOpacity="0.25" />
          <circle cx="88" cy="28" r="12" fill="#ffffff" fillOpacity="0.6" />
        </svg>
      </div>
    );
  }

  if (!transparentSrc) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top-Left: Marigold, Jasmine, Chamomile & Olive Leaves */}
      <div
        className="absolute top-0 left-0 w-[38vw] min-w-[140px] max-w-[270px] lg:max-w-[320px] overflow-hidden"
        style={{
          aspectRatio: '533 / 979',
          clipPath:
            'polygon(0% 0%, 100% 0%, 100% 32%, 50% 39%, 50% 100%, 0% 100%)',
        }}
      >
        <img
          src={transparentSrc}
          alt=""
          className="absolute top-0 left-0 max-w-none select-none"
          style={{ width: '232.56%', height: 'auto' }}
        />
      </div>

      {/* Top-Right: Gold Line-Art Botanicals */}
      <div
        className="absolute top-0 right-0 w-[38vw] min-w-[140px] max-w-[260px] lg:max-w-[310px] overflow-hidden"
        style={{
          aspectRatio: '558 / 542',
          clipPath:
            'polygon(0% 0%, 100% 0%, 100% 100%, 53.3% 100%, 53.3% 58%, 0% 58%)',
        }}
      >
        <img
          src={transparentSrc}
          alt=""
          className="absolute top-0 right-0 max-w-none select-none"
          style={{ width: '222.22%', height: 'auto' }}
        />
      </div>

      {/* Bottom-Left: Gold Line-Art Botanicals */}
      <div
        className="absolute bottom-0 left-0 w-[38vw] min-w-[140px] max-w-[260px] lg:max-w-[310px] overflow-hidden"
        style={{
          aspectRatio: '558 / 524',
          clipPath:
            'polygon(0% 0%, 47.7% 0%, 47.7% 53.3%, 100% 53.3%, 100% 100%, 0% 100%)',
        }}
      >
        <img
          src={transparentSrc}
          alt=""
          className="absolute bottom-0 left-0 max-w-none select-none"
          style={{ width: '222.22%', height: 'auto' }}
        />
      </div>

      {/* Bottom-Right: Marigold, Jasmine, Chamomile & Olive Leaves */}
      <div
        className="absolute bottom-0 right-0 w-[36vw] min-w-[135px] max-w-[255px] lg:max-w-[305px] overflow-hidden"
        style={{
          aspectRatio: '508 / 996',
          clipPath:
            'polygon(47.5% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 75.4%, 47.5% 75.4%)',
        }}
      >
        <img
          src={transparentSrc}
          alt=""
          className="absolute bottom-0 right-0 max-w-none select-none"
          style={{ width: '243.9%', height: 'auto' }}
        />
      </div>
    </div>
  );
}
