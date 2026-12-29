import { useEffect, useState } from 'react';

const CAMPUS_VIDEO_URL = 'https://srcmzn.com/img/Video/IMG_7029.mp4';

const FALLBACK_SLIDES = [
  {
    src: '/src/assets/images/campus_photo_1_1798232641390.jpg',
    alt: 'Shri Ram College Muzaffarnagar main campus courtyard',
  },
  {
    src: '/src/assets/images/campus_photo_2_1798232641459.jpg',
    alt: 'Shri Ram College Muzaffarnagar academic block',
  },
];

export function CampusBackground() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (videoReady && !videoFailed) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FALLBACK_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [videoReady, videoFailed]);

  return (
    <>
      {/* Background Layer 1: Official srcmzn.com looping campus video with instant photo fallback */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-surface overflow-hidden" aria-hidden="true">
        {/* Instant fallback campus slideshow while video buffers */}
        {FALLBACK_SLIDES.map((slide, idx) =>
          failedSlides[idx] ? (
            <div
              key={slide.src}
              className={`absolute inset-0 bg-gradient-to-br from-[#002847] via-[#00182E] to-[#001020] transition-opacity duration-700 ${
                activeIndex === idx ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              onError={() => setFailedSlides((prev) => ({ ...prev, [idx]: true }))}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                activeIndex === idx && (!videoReady || videoFailed) ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )
        )}

        {/* Live Official srcmzn.com Background Video */}
        {!videoFailed && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src={CAMPUS_VIDEO_URL} type="video/mp4" />
          </video>
        )}

        {/* Measured Royal Navy Scrim for crisp WCAG contrast over video motion */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0, 22, 42, 0.72) 0%, rgba(0, 34, 64, 0.56) 44%, rgba(0, 18, 36, 0.84) 100%)',
          }}
        />
        {/* Subtle centered crimson + navy spotlight behind ambassador portrait */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(224, 36, 84, 0.14) 0%, rgba(0, 58, 102, 0.18) 38%, rgba(0, 16, 32, 0.42) 86%)',
          }}
        />
      </div>

      {/* Background Layer 2: Subtle navy & crimson isometric campus skyline silhouette */}
      <div
        className="fixed bottom-0 inset-x-0 z-[1] pointer-events-none flex justify-center overflow-hidden opacity-25"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full max-w-[1440px] h-14 sm:h-18"
        >
          {/* Left Isometric Wing */}
          <polygon points="40,160 40,95 140,60 240,95 240,160" fill="#04223B" stroke="#19446B" strokeWidth="1" />
          <polygon points="40,95 140,60 140,160 40,160" fill="#072B49" />
          <polygon points="140,60 240,95 240,160 140,160" fill="#02192E" />
          <rect x="65" y="102" width="10" height="12" rx="1" fill="#E02454" opacity="0.7" />
          <rect x="85" y="95" width="10" height="12" rx="1" fill="#E5B24C" opacity="0.8" />
          <rect x="105" y="88" width="10" height="12" rx="1" fill="#E02454" opacity="0.55" />
          <rect x="165" y="98" width="10" height="12" rx="1" fill="#E5B24C" opacity="0.65" />
          <rect x="188" y="106" width="10" height="12" rx="1" fill="#E02454" opacity="0.8" />

          {/* Left-Center Library Block */}
          <polygon points="270,160 270,110 350,82 430,110 430,160" fill="#04223B" stroke="#19446B" strokeWidth="1" />
          <polygon points="270,110 350,82 350,160 270,160" fill="#072B49" />
          <polygon points="350,82 430,110 430,160 350,160" fill="#02192E" />
          <rect x="295" y="118" width="12" height="10" rx="1" fill="#FF4D77" opacity="0.7" />
          <rect x="372" y="114" width="12" height="10" rx="1" fill="#E5B24C" opacity="0.75" />

          {/* Right-Center Engineering Tower */}
          <polygon points="990,160 990,92 1080,58 1170,92 1170,160" fill="#04223B" stroke="#19446B" strokeWidth="1" />
          <polygon points="990,92 1080,58 1080,160 990,160" fill="#072B49" />
          <polygon points="1080,58 1170,92 1170,160 1080,160" fill="#02192E" />
          <rect x="1015" y="100" width="10" height="12" rx="1" fill="#E5B24C" opacity="0.75" />
          <rect x="1038" y="92" width="10" height="12" rx="1" fill="#E02454" opacity="0.65" />
          <rect x="1105" y="94" width="10" height="12" rx="1" fill="#E02454" opacity="0.75" />
          <rect x="1128" y="104" width="10" height="12" rx="1" fill="#FF4D77" opacity="0.85" />

          {/* Far Right Academic Hall */}
          <polygon points="1210,160 1210,104 1300,72 1390,104 1390,160" fill="#04223B" stroke="#19446B" strokeWidth="1" />
          <polygon points="1210,104 1300,72 1300,160 1210,160" fill="#072B49" />
          <polygon points="1300,72 1390,104 1390,160 1300,160" fill="#02192E" />
          <rect x="1238" y="112" width="11" height="11" rx="1" fill="#E02454" opacity="0.65" />
          <rect x="1262" y="104" width="11" height="11" rx="1" fill="#E5B24C" opacity="0.8" />
          <rect x="1325" y="108" width="11" height="11" rx="1" fill="#FF4D77" opacity="0.7" />

          {/* Subtle bottom accent rule */}
          <line x1="0" y1="159" x2="1440" y2="159" stroke="#E02454" strokeWidth="1.5" opacity="0.35" />
        </svg>
      </div>
    </>
  );
}
