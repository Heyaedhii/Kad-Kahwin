import { type CSSProperties, useEffect, useState } from 'react';
import { motion } from 'motion/react';

const GOLD_FLORAL_SOURCE = '/assets/aistudio/3_5e8d1d4b.png';
const PAINTED_FLORAL_SOURCE = '/assets/aistudio/4_b9e4d3d4.png';

const PETALS = [
  { left: '8%', size: 11, duration: '15s', delay: '0s', color: '#e69848' },
  { left: '19%', size: 9, duration: '18s', delay: '-4s', color: '#fff8ee' },
  { left: '31%', size: 10, duration: '14s', delay: '-9s', color: '#d7a85c' },
  { left: '46%', size: 8, duration: '19s', delay: '-2s', color: '#fff8ee' },
  { left: '58%', size: 11, duration: '16s', delay: '-11s', color: '#e69848' },
  { left: '72%', size: 9, duration: '17s', delay: '-6s', color: '#d7a85c' },
  { left: '84%', size: 10, duration: '15s', delay: '-13s', color: '#fff8ee' },
  { left: '93%', size: 8, duration: '18s', delay: '-7s', color: '#e69848' },
];

function cropCanvasToOpaque(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  const { data } = ctx.getImageData(0, 0, width, height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return canvas;

  const pad = 4;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);

  const cropped = document.createElement('canvas');
  cropped.width = sw;
  cropped.height = sh;
  const croppedCtx = cropped.getContext('2d');
  if (!croppedCtx) return canvas;

  croppedCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  return cropped;
}

function processGoldLineArt(img: HTMLImageElement): HTMLCanvasElement {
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

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);

    if (minC >= 244 && maxC - minC <= 18) {
      data[p + 3] = 0;
    } else if (minC >= 195 && maxC - minC <= 45) {
      const t = (244 - minC) / (244 - 195);
      data[p + 3] = Math.round(Math.max(0, Math.min(1, t)) * 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return cropCanvasToOpaque(canvas);
}

function processPaintedFloral(img: HTMLImageElement): HTMLCanvasElement {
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

  const bgMask = new Uint8Array(total);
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

  // Soften 1px anti-aliased fringe pixels bordering the transparent background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (bgMask[idx]) continue;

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
  return cropCanvasToOpaque(canvas);
}

function loadProcessedAsset(
  src: string,
  processor: (img: HTMLImageElement) => HTMLCanvasElement
): Promise<{ url: string; shouldRevoke: boolean }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;

    img.onload = () => {
      try {
        const canvas = processor(img);
        canvas.toBlob((blob) => {
          if (blob) {
            resolve({ url: URL.createObjectURL(blob), shouldRevoke: true });
          } else {
            resolve({
              url: canvas.toDataURL('image/png'),
              shouldRevoke: false,
            });
          }
        }, 'image/png');
      } catch {
        resolve({ url: src, shouldRevoke: false });
      }
    };

    img.onerror = () => reject(new Error(`Failed to load ${src}`));
  });
}

export function FloatingPetals() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      aria-hidden="true"
    >
      {PETALS.map((petal, index) => (
        <span
          key={index}
          className="animate-petal absolute top-0 pointer-events-none"
          style={
            {
              left: petal.left,
              '--petal-duration': petal.duration,
              '--petal-delay': petal.delay,
            } as CSSProperties
          }
        >
          <svg
            width={petal.size}
            height={petal.size * 1.4}
            viewBox="0 0 12 17"
            fill="none"
          >
            <path
              d="M6 0C9.5 4 12 8.2 10.5 12.6C9.5 15.2 7.5 16.5 6 16.5C4.5 16.5 2.5 15.2 1.5 12.6C0 8.2 2.5 4 6 0Z"
              fill={petal.color}
              fillOpacity="0.72"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

function useGoldFloralSrc() {
  const [goldSrc, setGoldSrc] = useState<string>('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let urlToRevoke: string | null = null;

    loadProcessedAsset(GOLD_FLORAL_SOURCE, processGoldLineArt)
      .then((result) => {
        if (!active) {
          if (result.shouldRevoke) URL.revokeObjectURL(result.url);
          return;
        }
        if (result.shouldRevoke) urlToRevoke = result.url;
        setGoldSrc(result.url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
    };
  }, []);

  return { goldSrc, failed };
}

/**
 * Four-corner gold line-art floral frame for the second page invitation card,
 * matching the classic symmetrical corner layout of the reference card.
 */
export function CardFloralCorners() {
  const { goldSrc, failed } = useGoldFloralSrc();

  if (failed || !goldSrc) {
    return null;
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
      aria-hidden="true"
    >
      {/* Top-Left */}
      <img
        src={goldSrc}
        alt=""
        className="absolute top-0 left-0 w-[40%] sm:w-[34%] max-w-[215px] h-auto select-none -translate-x-[18%] -translate-y-[22%] scale-y-[-1] opacity-85"
      />
      {/* Top-Right */}
      <img
        src={goldSrc}
        alt=""
        className="absolute top-0 right-0 w-[40%] sm:w-[34%] max-w-[215px] h-auto select-none translate-x-[18%] -translate-y-[22%] scale-[-1] opacity-85"
      />
      {/* Bottom-Left */}
      <img
        src={goldSrc}
        alt=""
        className="absolute bottom-0 left-0 w-[40%] sm:w-[34%] max-w-[215px] h-auto select-none -translate-x-[18%] translate-y-[22%] opacity-85"
      />
      {/* Bottom-Right */}
      <img
        src={goldSrc}
        alt=""
        className="absolute bottom-0 right-0 w-[40%] sm:w-[34%] max-w-[215px] h-auto select-none translate-x-[18%] translate-y-[22%] scale-x-[-1] opacity-85"
      />
    </div>
  );
}

/**
 * Botanical four-corner frame built from the standalone floral clusters:
 * - Top-left & bottom-right: marigold, white jasmine, chamomile & olive foliage
 * - Top-right & bottom-left: delicate gold line-art botanicals
 */
export function FloralFrame() {
  const [goldSrc, setGoldSrc] = useState<string>('');
  const [paintedSrc, setPaintedSrc] = useState<string>('');
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const urlsToRevoke: string[] = [];

    Promise.all([
      loadProcessedAsset(GOLD_FLORAL_SOURCE, processGoldLineArt),
      loadProcessedAsset(PAINTED_FLORAL_SOURCE, processPaintedFloral),
    ])
      .then(([goldResult, paintedResult]) => {
        if (!active) {
          if (goldResult.shouldRevoke) URL.revokeObjectURL(goldResult.url);
          if (paintedResult.shouldRevoke)
            URL.revokeObjectURL(paintedResult.url);
          return;
        }
        if (goldResult.shouldRevoke) urlsToRevoke.push(goldResult.url);
        if (paintedResult.shouldRevoke) urlsToRevoke.push(paintedResult.url);
        setGoldSrc(goldResult.url);
        setPaintedSrc(paintedResult.url);
      })
      .catch(() => {
        if (active) setImageFailed(true);
      });

    return () => {
      active = false;
      for (const url of urlsToRevoke) {
        URL.revokeObjectURL(url);
      }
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

  if (!goldSrc || !paintedSrc) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top-Left: Marigold, Jasmine, Chamomile & Olive Leaves */}
      <div className="absolute top-0 left-0 w-[62vw] min-w-[220px] max-w-[380px] lg:max-w-[460px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="animate-floral-tl"
        >
          <img
            src={paintedSrc}
            alt=""
            className="w-full h-auto block select-none -translate-x-[30%] -translate-y-[7%] rotate-180"
          />
        </motion.div>
      </div>

      {/* Top-Right: Gold Line-Art Botanicals */}
      <div className="absolute top-0 -right-[1cm] w-[70vw] min-w-[260px] max-w-[465px] lg:max-w-[565px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="animate-floral-tr"
        >
          <img
            src={goldSrc}
            alt=""
            className="w-full h-auto block select-none translate-x-[12%] -translate-y-[10%] rotate-180"
          />
        </motion.div>
      </div>

      {/* Bottom-Left: Gold Line-Art Botanicals */}
      <div className="absolute bottom-0 -left-[1cm] w-[70vw] min-w-[260px] max-w-[465px] lg:max-w-[565px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="animate-floral-bl"
        >
          <img
            src={goldSrc}
            alt=""
            className="w-full h-auto block select-none -translate-x-[12%] translate-y-[10%]"
          />
        </motion.div>
      </div>

      {/* Bottom-Right: Marigold, Jasmine, Chamomile & Olive Leaves */}
      <div className="absolute bottom-0 right-0 w-[62vw] min-w-[220px] max-w-[380px] lg:max-w-[460px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="animate-floral-br"
        >
          <img
            src={paintedSrc}
            alt=""
            className="w-full h-auto block select-none translate-x-[30%] translate-y-[7%]"
          />
        </motion.div>
      </div>
    </div>
  );
}
