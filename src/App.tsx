import { useEffect, useRef, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Music,
  Pause,
} from 'lucide-react';
import QRCode from 'qrcode';
import { FloralFrame } from './components/FloralFrame';

interface CountdownState {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isPast: boolean;
}

const WEDDING_DATE_ISO = '2027-03-13T12:00:00+08:00';
const MAPS_URL =
  'https://maps.google.com/?q=Kampung+Surau+Haji+Daud,+21070+Kuala+Terengganu,+Terengganu';
const VENUE_ADDRESS =
  'Kampung Surau Haji Daud, 21070 Kuala Terengganu, Terengganu';

function getCountdown(): CountdownState {
  const target = new Date(WEDDING_DATE_ISO).getTime();
  const now = Date.now();
  const distance = target - now;

  if (distance <= 0) {
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isPast: true,
    };
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  );
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isPast: false,
  };
}

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [countdown, setCountdown] = useState<CountdownState>(getCountdown);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(MAPS_URL, {
      width: 240,
      margin: 1,
      color: {
        dark: '#3d4b29',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOpenInvitation = () => {
    setIsOpen(true);
    const audio = audioRef.current;
    if (audio) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleToggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(VENUE_ADDRESS);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleDownloadCalendar = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Raikan Cinta//Izzuddin & Shazmieliaa//MS',
      'BEGIN:VEVENT',
      'UID:izzuddin-shazmieliaa-20270313@raikancinta',
      'DTSTAMP:20261214T000000Z',
      'DTSTART:20270313T040000Z',
      'DTEND:20270313T080000Z',
      'SUMMARY:Majlis Perkahwinan Izzuddin & Shazmieliaa',
      `LOCATION:${VENUE_ADDRESS}`,
      'DESCRIPTION:Raikan Cinta Izzuddin & Shazmieliaa di Kampung Surau Haji Daud.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Izzuddin-Shazmieliaa-13Mac2027.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#ffefdd] text-[#516337] relative selection:bg-[#516337]/15">
      <audio ref={audioRef} loop preload="none">
        <source
          src="/assets/aistudio/thousand-years.mp3"
          type="audio/mpeg"
        />
      </audio>

      <FloralFrame />

      {/* Cover Screen */}
      {!isOpen && (
        <main className="min-h-screen flex items-center justify-center px-5 py-10 relative z-10">
          <section
            aria-label="Sampul Jemputan"
            className="w-full max-w-[390px] sm:max-w-[430px] min-h-[78vh] bg-[#fff5e9] rounded-[220px] border-[1.5px] border-[#f0cca8] px-7 py-16 flex flex-col items-center justify-center text-center shadow-[0_18px_45px_rgba(81,99,55,0.08)]"
          >
            <p className="text-sm sm:text-base tracking-[0.28em] uppercase font-medium text-[#516337] mb-7">
              Raikan Cinta
            </p>

            <h1 className="font-['Dr_Sugiyama',cursive] text-[49px] leading-[50px] text-[#516337] font-normal">
              Izzuddin
              <span className="block text-[2.25rem] sm:text-[2.6rem] leading-[43px] my-1 font-serif-editorial italic">
                &amp;
              </span>
              Shazmieliaa
            </h1>

            {/* Date Lockup matching reference card */}
            <div className="mt-9 mb-6 w-full max-w-[280px]">
              <p className="font-['Libre_Baskerville',serif] text-sm tracking-[0.24em] uppercase font-medium text-[#516337] mb-1">
                Mac
              </p>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="border-y border-[#516337]/60 py-1.5 text-xs sm:text-sm tracking-[0.18em] uppercase font-bold font-['Libre_Baskerville',serif]">
                  Sabtu
                </div>
                <span className="font-['Libre_Baskerville',serif] text-[2.75rem] sm:text-[3.2rem] font-semibold leading-none text-[#516337] tabular-nums-clean px-1">
                  13
                </span>
                <div className="border-y border-[#516337]/60 py-1.5 text-xs sm:text-sm tracking-[0.16em] uppercase font-medium font-['Libre_Baskerville',serif]">
                  At 12PM
                </div>
              </div>
              <p className="font-['Libre_Baskerville',serif] text-base tracking-[0.26em] font-medium text-[#516337] mt-1.5 tabular-nums-clean">
                2027
              </p>
            </div>

            <p className="font-serif-editorial font-normal italic text-base text-[#687752] mb-1">
              di
            </p>
            <p className="text-[13px] tracking-[0.18em] uppercase font-bold text-[#516337] leading-snug mb-8 max-w-[230px]">
              Kampung Surau Haji Daud
            </p>

            <button
              type="button"
              onClick={handleOpenInvitation}
              className="min-h-[44px] px-7 py-3 rounded-full bg-[#516337] text-[#fff5e9] text-sm tracking-[0.16em] uppercase font-semibold hover:bg-[#3d4b29] active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
            >
              Buka Jemputan
            </button>
          </section>
        </main>
      )}

      {/* Main Invitation View */}
      {isOpen && (
        <>
          <main className="relative z-10 max-w-5xl mx-auto px-5 sm:px-10 lg:px-16 py-16 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Column: Arch Greeting & Countdown */}
              <section
                aria-label="Ucapan & Tarikh Majlis"
                className="lg:col-span-6 bg-[#fff5e9] rounded-t-[200px] rounded-b-[28px] border-[1.5px] border-[#f0cca8] px-7 sm:px-10 pt-16 pb-12 text-center flex flex-col justify-between shadow-[0_14px_36px_rgba(81,99,55,0.06)]"
              >
                <div>
                  <p className="text-sm tracking-[0.22em] uppercase font-semibold text-[#c75b12] mb-3">
                    Assalamualaikum W.B.T
                  </p>
                  <p className="text-base sm:text-lg text-[#687752] leading-relaxed">
                    Dengan penuh kesyukuran ke hadrat Ilahi, kami sekeluarga
                    menjemput Dato&apos; / Datin / Tuan / Puan / Encik / Cik ke
                    majlis perkahwinan
                  </p>

                  <div className="my-7 py-6 border-y border-[#f0cca8]">
                    <h1 className="font-script text-[2.9rem] sm:text-[3.4rem] leading-[1.15] text-[#516337] font-normal">
                      Muhammad Izzuddin
                      <span className="block font-serif-editorial italic text-2xl my-1 text-[#c75b12]">
                        &amp;
                      </span>
                      Shazmieliaa
                    </h1>
                  </div>

                  <p className="text-base sm:text-lg text-[#516337] font-medium">
                    Sabtu, 13 Mac 2027 · 12:00 Tengah Hari – 4:00 Petang
                  </p>
                  <p className="text-base text-[#687752] mt-1">
                    Kampung Surau Haji Daud, Kuala Terengganu
                  </p>
                </div>

                {/* Live Countdown */}
                <div className="mt-10 pt-7 border-t border-[#f0cca8]">
                  <p className="text-xs tracking-[0.22em] uppercase font-semibold text-[#687752] mb-4">
                    Menghitung Hari Bahagia
                  </p>
                  {countdown.isPast ? (
                    <p className="text-xl font-semibold text-[#516337]">
                      Selamat Pengantin Baru
                    </p>
                  ) : (
                    <div
                      id="countdown"
                      className="grid grid-cols-4 divide-x divide-[#f0cca8] max-w-sm mx-auto"
                    >
                      <div className="px-2">
                        <span className="block text-2xl sm:text-3xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                          {countdown.days}
                        </span>
                        <span className="text-xs tracking-[0.14em] uppercase text-[#687752]">
                          Hari
                        </span>
                      </div>
                      <div className="px-2">
                        <span className="block text-2xl sm:text-3xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                          {countdown.hours}
                        </span>
                        <span className="text-xs tracking-[0.14em] uppercase text-[#687752]">
                          Jam
                        </span>
                      </div>
                      <div className="px-2">
                        <span className="block text-2xl sm:text-3xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                          {countdown.minutes}
                        </span>
                        <span className="text-xs tracking-[0.14em] uppercase text-[#687752]">
                          Minit
                        </span>
                      </div>
                      <div className="px-2">
                        <span className="block text-2xl sm:text-3xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                          {countdown.seconds}
                        </span>
                        <span className="text-xs tracking-[0.14em] uppercase text-[#687752]">
                          Saat
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Right Column: Schedule, Venue & QR */}
              <section
                aria-label="Maklumat Majlis & Lokasi"
                className="lg:col-span-6 bg-[#fff5e9] rounded-[28px] border-[1.5px] border-[#f0cca8] px-7 sm:px-10 py-12 text-center flex flex-col justify-between shadow-[0_14px_36px_rgba(81,99,55,0.06)]"
              >
                <div>
                  <h2 className="font-script text-[2.75rem] leading-tight text-[#516337] mb-5">
                    Maklumat Majlis
                  </h2>

                  <div className="space-y-2 text-base sm:text-lg text-[#516337]">
                    <p>
                      <span className="font-semibold">Tarikh:</span> Sabtu, 13
                      Mac 2027
                    </p>
                    <p>
                      <span className="font-semibold">Jamuan Makan:</span>{' '}
                      12:00 Tengah Hari – 4:00 Petang
                    </p>
                    <p>
                      <span className="font-semibold">Ketibaan Pengantin:</span>{' '}
                      1:00 Petang
                    </p>
                  </div>

                  <div className="my-7 border-t border-[#f0cca8]" />

                  <div className="flex items-center justify-center gap-2 text-[#c75b12] mb-2">
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-xs tracking-[0.22em] uppercase font-semibold">
                      Lokasi Majlis
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-[#516337]">
                    Kampung Surau Haji Daud
                  </p>
                  <p className="text-base text-[#687752]">
                    21070 Kuala Terengganu, Terengganu
                  </p>

                  {/* QR Code generated offline */}
                  <div className="mt-6 mb-5 inline-flex flex-col items-center bg-white p-3.5 rounded-xl border border-[#f0cca8]">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt="Kod QR Lokasi Kampung Surau Haji Daud"
                        className="w-36 h-36 block"
                      />
                    ) : (
                      <div className="w-36 h-36 flex items-center justify-center text-sm text-[#687752]">
                        Memuat QR...
                      </div>
                    )}
                    <span className="mt-2 text-xs tracking-[0.16em] uppercase font-semibold text-[#516337]">
                      Imbas Lokasi
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href={MAPS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#516337] text-[#fff5e9] text-xs sm:text-sm tracking-[0.12em] uppercase font-semibold hover:bg-[#3d4b29] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Buka Google Maps</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#516337] text-[#516337] text-xs sm:text-sm tracking-[0.12em] uppercase font-semibold hover:bg-[#516337]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Alamat Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Salin Alamat</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadCalendar}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#516337]/50 text-[#516337] text-xs sm:text-sm tracking-[0.12em] uppercase font-semibold hover:bg-[#516337]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                  >
                    <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Simpan Tarikh</span>
                  </button>
                </div>
              </section>
            </div>

            <footer className="mt-10 text-center text-sm tracking-[0.18em] uppercase text-[#687752]">
              Izzuddin &amp; Shazmieliaa · 13 Mac 2027
            </footer>
          </main>

          {/* Floating Music Toggle */}
          <button
            type="button"
            onClick={handleToggleMusic}
            aria-label={isPlaying ? 'Hentikan muzik' : 'Mainkan muzik'}
            title={isPlaying ? 'Hentikan muzik' : 'Mainkan muzik'}
            className="fixed bottom-5 right-5 z-40 min-w-[46px] min-h-[46px] rounded-full bg-[#516337] text-[#fff5e9] shadow-lg flex items-center justify-center hover:bg-[#3d4b29] active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Music className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </>
      )}
    </div>
  );
}
