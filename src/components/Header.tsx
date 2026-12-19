import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, Menu, X} from 'lucide-react';
import {DentalLogo} from './DentalLogo';

interface HeaderProps {
  onNavigateHome: (sectionId?: string) => void;
}

const OVERLAY_NAV_ITEMS = [
  {label: 'Home', sectionId: 'home'},
  {label: 'Meet Dr. Aanya Mehta', sectionId: 'about'},
  {label: 'Our Treatments', sectionId: 'treatments'},
  {label: 'Book Appointment', sectionId: 'book-appointment'},
  {label: 'Contact', sectionId: 'contact'},
];

export function Header({onNavigateHome}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollbarGap, setScrollbarGap] = useState(0);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = 'hidden';
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, scrollbarGap]);

  function handleToggleMenu() {
    if (!menuOpen) {
      const gap = Math.max(
        0,
        window.innerWidth - document.documentElement.clientWidth,
      );
      setScrollbarGap(gap);
      setMenuOpen(true);
    } else {
      setMenuOpen(false);
    }
  }

  function handleNavClick(sectionId?: string) {
    setMenuOpen(false);
    onNavigateHome(sectionId);
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[#D6E6F6]/75">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark */}
          <div className="flex items-center justify-start">
            <a
              href="#home"
              onClick={(event) => {
                event.preventDefault();
                handleNavClick();
              }}
              className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#347BC2] rounded-md"
            >
              <DentalLogo />
            </a>
          </div>

          {/* Right: Minimal Menu Trigger */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="fullscreen-nav-overlay"
              onClick={handleToggleMenu}
              className="inline-flex items-center justify-center gap-2 px-3.5 h-11 rounded-full text-[#102D55] hover:bg-[#EAF4FB] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
            >
              {menuOpen ? (
                <X className="w-5 h-5 shrink-0" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline-block w-9 text-left text-xs font-semibold tracking-wide text-[#526174]">
                {menuOpen ? 'Close' : 'Menu'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Dark Navy Navigation Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="fullscreen-nav-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
            style={scrollbarGap > 0 ? {paddingRight: `${scrollbarGap}px`} : undefined}
            className="fixed inset-0 z-50 bg-[#0E2442]/96 backdrop-blur-md text-white flex flex-col justify-between"
          >
            {/* Mirror Top Bar */}
            <div className="border-b border-white/10">
              <div className="max-w-[1380px] mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
                <div className="flex items-center justify-start">
                  <button
                    type="button"
                    onClick={() => handleNavClick()}
                    className="inline-flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8DB9E8] rounded-md"
                  >
                    <DentalLogo inverted />
                  </button>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 px-3.5 h-11 rounded-full text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8DB9E8]"
                  >
                    <X className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline-block w-9 text-left text-xs font-semibold tracking-wide text-white/80">
                      Close
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Overlay Main Content with Low-Opacity Minimalist Art */}
            <div className="relative flex-1 w-full overflow-hidden flex flex-col justify-end">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                <svg
                  viewBox="0 0 1440 760"
                  fill="none"
                  preserveAspectRatio="xMidYMid slice"
                  className="w-full h-full"
                >
                  <defs>
                    <radialGradient
                      id="navGlowRight"
                      cx="0"
                      cy="0"
                      r="1"
                      gradientUnits="userSpaceOnUse"
                      gradientTransform="translate(1140 210) rotate(25) scale(520 420)"
                    >
                      <stop stopColor="#8DB9E8" stopOpacity="0.14" />
                      <stop offset="1" stopColor="#0E2442" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient
                      id="navGlowLeft"
                      cx="0"
                      cy="0"
                      r="1"
                      gradientUnits="userSpaceOnUse"
                      gradientTransform="translate(220 580) rotate(-20) scale(460 360)"
                    >
                      <stop stopColor="#9BE2E6" stopOpacity="0.1" />
                      <stop offset="1" stopColor="#0E2442" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <rect width="1440" height="760" fill="url(#navGlowRight)" />
                  <rect width="1440" height="760" fill="url(#navGlowLeft)" />

                  {/* Flowing minimalist architectural curves */}
                  <path
                    d="M-80 490C240 610 560 250 860 350C1140 444 1280 260 1520 150"
                    stroke="#8DB9E8"
                    strokeWidth="1.2"
                    strokeOpacity="0.18"
                  />
                  <path
                    d="M-80 535C255 655 575 298 875 398C1155 492 1295 308 1520 200"
                    stroke="#A4E6EA"
                    strokeWidth="1"
                    strokeOpacity="0.12"
                  />

                  {/* Subtle concentric geometric arcs in upper-right space */}
                  <circle
                    cx="1140"
                    cy="220"
                    r="160"
                    stroke="#A4E6EA"
                    strokeWidth="1"
                    strokeOpacity="0.14"
                  />
                  <circle
                    cx="1140"
                    cy="220"
                    r="235"
                    stroke="#8DB9E8"
                    strokeWidth="1"
                    strokeOpacity="0.1"
                  />

                  {/* Delicate minimalist tooth contour */}
                  <g
                    transform="translate(1070 150) scale(5.8)"
                    stroke="#A4E6EA"
                    strokeWidth="0.35"
                    strokeOpacity="0.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7.5 4.2c-2.3 0-3.8 1.9-3.8 4.6 0 2.7 1.3 4.6 2.2 7.8.5 1.6 1.1 2.4 1.9 2.4.7 0 1.2-.8 1.7-2.6.4-1.3 1-2.1 2.5-2.1s2.1.8 2.5 2.1c.5 1.8 1 2.6 1.7 2.6.8 0 1.4-.8 1.9-2.4.9-3.2 2.2-5.1 2.2-7.8 0-2.7-1.5-4.6-3.8-4.6-1.5 0-2.6.7-3.5 1.3a2.1 2.1 0 0 1-2 0C10.1 4.9 9 4.2 7.5 4.2Z" />
                  </g>
                </svg>
              </div>

              <div className="relative z-10 max-w-[1380px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
                  <nav
                    aria-label="Full screen navigation"
                    className="lg:col-span-7 flex flex-col items-start space-y-2 sm:space-y-3"
                  >
                    {OVERLAY_NAV_ITEMS.map((item, idx) => (
                      <motion.a
                        key={item.sectionId}
                        href={`#${item.sectionId}`}
                        initial={{opacity: 0, y: 14}}
                        animate={{opacity: 1, y: 0}}
                        transition={{
                          duration: 0.28,
                          delay: idx * 0.035,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        onClick={(event) => {
                          event.preventDefault();
                          handleNavClick(
                            item.sectionId === 'home' ? undefined : item.sectionId,
                          );
                        }}
                        className="group inline-flex items-center gap-3 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white/90 hover:text-[#A4E6EA] transition-colors py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8DB9E8] rounded-sm"
                      >
                        <span>{item.label}</span>
                        <ArrowRight
                          className="w-6 h-6 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150"
                          aria-hidden="true"
                        />
                      </motion.a>
                    ))}
                  </nav>

                  <motion.div
                    initial={{opacity: 0, y: 12}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 0.3, delay: 0.14, ease: [0.16, 1, 0.3, 1]}}
                    className="lg:col-span-5 lg:text-right space-y-4 text-sm text-white/75 border-t border-white/10 pt-6 lg:border-t-0 lg:pt-0"
                  >
                    <div className="space-y-1">
                      <p className="font-display text-base font-semibold text-white">
                        Dental Care · Dr. Aanya Mehta
                      </p>
                      <p>Wright Town, Jabalpur, Madhya Pradesh, India</p>
                    </div>
                    <div className="space-y-1 tabular-nums">
                      <p>Monday – Saturday: 10:00 AM – 7:00 PM</p>
                      <p>Sunday: Closed</p>
                    </div>
                    <div className="space-y-1 text-white/65">
                      <p>hello@dentalcare.com</p>
                      <p className="tabular-nums">+91 89674578**</p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
