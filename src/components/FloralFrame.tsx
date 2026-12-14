import { useState } from 'react';

const FLORAL_SOURCE = '/assets/aistudio/1_9fe17c12.png';

/**
 * Botanical four-corner frame extracted from the reference floral artwork:
 * - Top-left & bottom-right: marigold, white jasmine, chamomile & olive foliage
 * - Top-right & bottom-left: delicate gold line-art botanicals
 */
export function FloralFrame() {
  const [imageFailed, setImageFailed] = useState(false);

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
          src={FLORAL_SOURCE}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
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
          src={FLORAL_SOURCE}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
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
          src={FLORAL_SOURCE}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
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
          src={FLORAL_SOURCE}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="absolute bottom-0 right-0 max-w-none select-none"
          style={{ width: '243.9%', height: 'auto' }}
        />
      </div>
    </div>
  );
}
