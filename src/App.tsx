import { useEffect, useRef, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Music,
  Pause,
  Phone,
} from 'lucide-react';
import QRCode from 'qrcode';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { FloatingPetals, FloralFrame } from './components/FloralFrame';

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

interface ContactPerson {
  name: string;
  role: string;
  phoneDisplay: string;
  whatsappNumber: string; // Digits only with country code, e.g. 60123456789
}

const GROOM_CONTACTS: ContactPerson[] = [
  {
    name: 'En. Mohd Nor',
    role: 'Bapa Pengantin Lelaki',
    phoneDisplay: '+60 12-345 6789',
    whatsappNumber: '60123456789',
  },
  {
    name: 'Pn. Rohani',
    role: 'Ibu Pengantin Lelaki',
    phoneDisplay: '+60 12-987 6543',
    whatsappNumber: '60129876543',
  },
];

const BRIDE_CONTACTS: ContactPerson[] = [
  {
    name: 'En. Roslan',
    role: 'Bapa Pengantin Perempuan',
    phoneDisplay: '+60 13-456 7890',
    whatsappNumber: '60134567890',
  },
  {
    name: 'Pn. Noraziah',
    role: 'Ibu Pengantin Perempuan',
    phoneDisplay: '+60 13-654 3210',
    whatsappNumber: '60136543210',
  },
];

function FloralDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#c9a15d]" />
      <svg
        width="36"
        height="16"
        viewBox="0 0 36 16"
        fill="none"
        className="text-[#c9a15d] shrink-0"
      >
        <path
          d="M18 2C19.5 5 21 6.5 24 8C21 9.5 19.5 11 18 14C16.5 11 15 9.5 12 8C15 6.5 16.5 5 18 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#c9a15d"
          fillOpacity="0.18"
        />
        <path
          d="M11 8C8 5.5 4.5 5.5 2 8C4.5 10.5 8 10.5 11 8Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M25 8C28 5.5 31.5 5.5 34 8C31.5 10.5 28 10.5 25 8Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      </svg>
      <span className="h-px w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#c9a15d]" />
    </div>
  );
}

function CornerFlourishes() {
  return (
    <div className="pointer-events-none" aria-hidden="true">
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        fill="none"
        className="absolute top-3.5 left-3.5 text-[#c9a15d]/70"
      >
        <path
          d="M4 34C4 16 16 4 34 4"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M8 24C8 14 14 8 24 8"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
        <circle cx="9" cy="9" r="2" fill="currentColor" />
      </svg>
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        fill="none"
        className="absolute top-3.5 right-3.5 text-[#c9a15d]/70 rotate-90"
      >
        <path
          d="M4 34C4 16 16 4 34 4"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M8 24C8 14 14 8 24 8"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
        <circle cx="9" cy="9" r="2" fill="currentColor" />
      </svg>
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        fill="none"
        className="absolute bottom-3.5 left-3.5 text-[#c9a15d]/70 -rotate-90"
      >
        <path
          d="M4 34C4 16 16 4 34 4"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M8 24C8 14 14 8 24 8"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
        <circle cx="9" cy="9" r="2" fill="currentColor" />
      </svg>
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        fill="none"
        className="absolute bottom-3.5 right-3.5 text-[#c9a15d]/70 rotate-180"
      >
        <path
          d="M4 34C4 16 16 4 34 4"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M8 24C8 14 14 8 24 8"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
        <circle cx="9" cy="9" r="2" fill="currentColor" />
      </svg>
    </div>
  );
}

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
  const userPausedRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const tryPlay = () => {
      if (userPausedRef.current || !audio.paused) return;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    };

    tryPlay();

    const handleFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-music-toggle="true"]')) return;
      tryPlay();
      if (!audio.paused) {
        cleanupListeners();
      }
    };

    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    window.addEventListener('pointerdown', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      cleanupListeners();
    };
  }, []);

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
    if (audio && !userPausedRef.current && audio.paused) {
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
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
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
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#ffefdd] text-[#516337] relative selection:bg-[#516337]/15">
      <audio
        ref={audioRef}
        autoPlay
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source
          src="/assets/aistudio/thousand-years.mp3"
          type="audio/mpeg"
        />
      </audio>

      <FloatingPetals />
      {!isOpen && <FloralFrame />}

      {/* Cover Screen & Main Invitation View with smooth transition */}
      <AnimatePresence mode="wait">
      {!isOpen ? (
        <motion.main
          key="cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="min-h-screen flex items-center justify-center px-5 py-10 relative z-10"
        >
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Sampul Jemputan"
            className="w-full max-w-[390px] sm:max-w-[430px] min-h-[78vh] bg-[#fff5e9] rounded-[220px] border-[1.5px] border-[#ffe3be] px-7 py-16 flex flex-col items-center justify-center text-center shadow-[0_18px_45px_rgba(81,99,55,0.08)]"
          >
            <motion.p
              initial={{ opacity: 0, y: 8, letterSpacing: '0.36em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.28em' }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-base tracking-[0.28em] uppercase font-medium text-[#516337] mb-7"
            >
              Raikan Cinta
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="font-script text-[49px] leading-[50px] text-[#516337] font-normal animate-script-glow"
            >
              Izzuddin
              <span className="block text-[2.25rem] sm:text-[2.6rem] leading-[43px] my-1 font-serif-editorial italic">
                &amp;
              </span>
              Shazmieliaa
            </motion.h1>

            {/* Date Lockup matching reference card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 mb-8 w-full max-w-[280px]"
            >
              <p className="font-['Libre_Baskerville',serif] text-sm tracking-[0.24em] uppercase font-medium text-[#516337] mb-1">
                MAC
              </p>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="border-y border-[#516337]/60 py-1.5 text-xs sm:text-sm tracking-[0.18em] uppercase font-bold font-['Libre_Baskerville',serif]">
                  Sabtu
                </div>
                <span className="font-['Libre_Baskerville',serif] text-[2.75rem] sm:text-[3.2rem] font-semibold leading-none text-[#516337] tabular-nums-clean px-1">
                  20
                </span>
                <div className="border-y border-[#516337]/60 py-1.5 text-xs sm:text-sm tracking-[0.16em] uppercase font-medium font-['Libre_Baskerville',serif]">
                  11 pagi
                </div>
              </div>
              <p className="font-['Libre_Baskerville',serif] text-base tracking-[0.26em] font-medium text-[#516337] mt-1.5 tabular-nums-clean">
                2027
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleOpenInvitation}
                className="min-h-[44px] px-7 py-3 rounded-full bg-[#516337] text-[#fff5e9] text-sm tracking-[0.16em] uppercase font-semibold hover:bg-[#3d4b29] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
              >
                Buka Jemputan
              </motion.button>
            </motion.div>
          </motion.section>
        </motion.main>
      ) : (
        <motion.main
          key="invitation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-5xl mx-auto px-5 sm:px-10 lg:px-16 py-16 sm:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: Arch Greeting & Countdown */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Ucapan & Tarikh Majlis"
              className="relative lg:col-span-6 bg-[#fff5e9] rounded-t-[200px] rounded-b-[28px] border-[1.5px] border-[#ffe3be] px-7 sm:px-10 pt-14 pb-12 text-center flex flex-col justify-between shadow-[0_14px_36px_rgba(81,99,55,0.06)] ring-1 ring-inset ring-[#ffe3be]/50 ring-offset-4 ring-offset-[#fff5e9]"
            >
              <div>
                {/* Top arch botanical crest */}
                <div className="flex justify-center mb-4" aria-hidden="true">
                  <svg
                    width="64"
                    height="24"
                    viewBox="0 0 64 24"
                    fill="none"
                    className="text-[#c9a15d]"
                  >
                    <path
                      d="M32 3C34.5 7 37 9.5 41 12C37 14.5 34.5 17 32 21C29.5 17 27 14.5 23 12C27 9.5 29.5 7 32 3Z"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      fill="#c9a15d"
                      fillOpacity="0.16"
                    />
                    <path
                      d="M21 12C15 8.5 9 9.5 4 14C10 15.5 16 15 21 12Z"
                      stroke="currentColor"
                      strokeWidth="1.1"
                    />
                    <path
                      d="M43 12C49 8.5 55 9.5 60 14C54 15.5 48 15 43 12Z"
                      stroke="currentColor"
                      strokeWidth="1.1"
                    />
                  </svg>
                </div>

                <motion.p
                  dir="rtl"
                  lang="ar"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="font-['Aref_Ruqaa','Amiri',serif] text-[1.9rem] sm:text-[2.25rem] leading-[1.7] font-normal text-[#516337] mb-4 select-none"
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[14px] sm:text-[16px] text-[#687752] leading-relaxed mb-4"
                >
                  Dengan penuh kesyukuran ke hadrat Ilahi, kami 
                </motion.p>

                <motion.p
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="font-script text-[1.5rem] sm:text-[2.0rem] leading-[1.2] text-[#516337] font-normal animate-script-glow"
                  >
                    Mazlan bin Ismail
                    <span className="block font-serif-editorial italic text-2xl my-1 text-[#c75b12]">
                      &amp;
                    </span>
                    Rohaya binti A Rahman
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[14px] sm:text-[16px] text-[#687752] leading-relaxed mt-4"
                >
                  menjemput Dato&apos; / Datin / Tuan / Puan / Encik / Cik ke
                  majlis perkahwinan
                </motion.p>

                <div className="my-7 py-6 border-y border-[#ffe3be]">
                  <motion.h1
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.75, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="font-script text-[2.15rem] sm:text-[2.65rem] leading-[1.2] text-[#516337] font-normal animate-script-glow"
                  >
                    Muhammad Izzuddin bin Mazlan
                    <span className="block font-serif-editorial italic text-2xl my-1 text-[#c75b12]">
                      &amp;
                    </span>
                    Nurul Shazmieliaa binti Ab Wahab
                  </motion.h1>
                </div>
                </div>

                {/* Live Countdown */}
                <div className="mt-10 pt-7 border-t border-[#ffe3be]">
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
                      className="grid grid-cols-4 divide-x divide-[#ffe3be] max-w-sm mx-auto"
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
              </motion.section>

              {/* Right Column: Schedule, Venue & QR */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                aria-label="Maklumat Majlis & Lokasi"
                className="relative lg:col-span-6 bg-[#fff5e9] rounded-[28px] border-[1.5px] border-[#ffe3be] px-7 sm:px-10 py-12 text-center flex flex-col justify-between shadow-[0_14px_36px_rgba(81,99,55,0.06)] ring-1 ring-inset ring-[#ffe3be]/50 ring-offset-4 ring-offset-[#fff5e9]"
              >
                <CornerFlourishes />
                <div>
                  <motion.h2
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="font-script text-[2.75rem] leading-tight text-[#516337] mb-3 animate-script-glow"
                  >
                    Aturcara Majlis
                  </motion.h2>
                  <FloralDivider className="mb-5" />

                  <div className="space-y-2 text-[14px] sm:text-[16px] text-[#516337]">
                    <p>
                      <span className="font-semibold">Tarikh:</span> Sabtu, 13
                      Mac 2027
                    </p>
                    <p>
                      <span className="font-semibold">Jamuan Makan:</span>{' '}
                      11:00 Pagi – 4:00 Petang
                    </p>
                    <p>
                      <span className="font-semibold">Ketibaan Pengantin:</span>{' '}
                      1:00 Petang
                    </p>
                  </div>

                  <FloralDivider className="my-7" />

                  <div className="flex items-center justify-center gap-2 text-[#c75b12] mb-2">
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-xs tracking-[0.22em] uppercase font-semibold">
                      Lokasi Majlis
                    </span>
                  </div>
                  <p className="text-[16px] font-semibold text-[#516337]">
                    Kampung Surau Haji Daud
                  </p>
                  <p className="text-[14px] text-[#687752]">
                    21070 Kuala Terengganu, Terengganu
                  </p>

                  {/* QR Code generated offline */}
                  <div className="mt-6 mb-5 inline-flex flex-col items-center bg-white p-3.5 rounded-xl border border-[#ffe3be]">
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
              </motion.section>
            </div>

            {/* Contact Section: Both Groom & Bride Sides with Call & WhatsApp */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Hubungi Keluarga Pengantin"
              className="relative mt-8 bg-[#fff5e9] rounded-[28px] border-[1.5px] border-[#ffe3be] px-7 sm:px-10 py-10 text-center shadow-[0_14px_36px_rgba(81,99,55,0.06)] ring-1 ring-inset ring-[#ffe3be]/50 ring-offset-4 ring-offset-[#fff5e9]"
            >
              <CornerFlourishes />
              <h2 className="font-script text-[2.5rem] leading-tight text-[#516337] mb-2 animate-script-glow">
                Hubungi Kami
              </h2>
              <FloralDivider className="mb-7" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 md:divide-x divide-[#ffe3be]">
                {/* Groom Side */}
                <div className="md:pr-8">
                  <p className="text-xs tracking-[0.22em] uppercase font-semibold text-[#c75b12] mb-5">
                    Pihak Pengantin Lelaki
                  </p>
                  <div className="space-y-4">
                    {GROOM_CONTACTS.map((person) => (
                      <div
                        key={person.whatsappNumber}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2 border-b border-[#ffe3be]/60 last:border-b-0 text-left"
                      >
                        <div>
                          <p className="text-lg font-semibold text-[#516337] leading-snug">
                            {person.name}
                          </p>
                          <p className="text-sm text-[#687752]">{person.role}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`tel:+${person.whatsappNumber}`}
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#516337]/50 text-[#516337] text-xs font-semibold hover:bg-[#516337]/10 transition-colors whitespace-nowrap shrink-0 tabular-nums-clean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{person.phoneDisplay}</span>
                          </a>
                          <a
                            href={`https://wa.me/${person.whatsappNumber}?text=${encodeURIComponent(
                              'Assalamualaikum, saya ingin bertanya mengenai majlis perkahwinan Izzuddin & Shazmieliaa.'
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`WhatsApp ${person.name}`}
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#516337] text-[#fff5e9] text-xs tracking-[0.08em] uppercase font-semibold hover:bg-[#3d4b29] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bride Side */}
                <div className="md:pl-8 pt-6 md:pt-0 border-t md:border-t-0 border-[#ffe3be]">
                  <p className="text-xs tracking-[0.22em] uppercase font-semibold text-[#c75b12] mb-5">
                    Pihak Pengantin Perempuan
                  </p>
                  <div className="space-y-4">
                    {BRIDE_CONTACTS.map((person) => (
                      <div
                        key={person.whatsappNumber}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2 border-b border-[#ffe3be]/60 last:border-b-0 text-left"
                      >
                        <div>
                          <p className="text-lg font-semibold text-[#516337] leading-snug">
                            {person.name}
                          </p>
                          <p className="text-sm text-[#687752]">{person.role}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`tel:+${person.whatsappNumber}`}
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#516337]/50 text-[#516337] text-xs font-semibold hover:bg-[#516337]/10 transition-colors whitespace-nowrap shrink-0 tabular-nums-clean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{person.phoneDisplay}</span>
                          </a>
                          <a
                            href={`https://wa.me/${person.whatsappNumber}?text=${encodeURIComponent(
                              'Assalamualaikum, saya ingin bertanya mengenai majlis perkahwinan Izzuddin & Shazmieliaa.'
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`WhatsApp ${person.name}`}
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#516337] text-[#fff5e9] text-xs tracking-[0.08em] uppercase font-semibold hover:bg-[#3d4b29] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>

            <footer className="mt-10 text-center text-sm tracking-[0.18em] uppercase text-[#687752]">
              <FloralDivider className="mb-4" />
              Izzuddin &amp; Shazmieliaa · 13 Mac 2027
            </footer>
          </motion.main>
      )}
      </AnimatePresence>

      {/* Floating Music Toggle (available on both cover and main views) */}
      <button
        type="button"
        data-music-toggle="true"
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
    </div>
    </MotionConfig>
  );
}
