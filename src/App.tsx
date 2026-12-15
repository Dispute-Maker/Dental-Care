import {useCallback, useEffect, useState} from 'react';
import {MotionConfig, motion} from 'motion/react';
import {
  CalendarCheck,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import {Header} from './components/Header';
import {HeroBentoCarousel} from './components/HeroBentoCarousel';
import {ClinicImage} from './components/ClinicImage';
import {CheckupForm} from './components/CheckupForm';
import {ThankYouPage} from './components/ThankYouPage';
import {
  type SubmittedCheckupRecord,
  TREATMENT_OPTIONS,
} from './types/checkup';

const ABOUT_DENTIST_IMAGE =
  '/src/assets/images/hero_aanya_portrait_1796374626178.jpg';
const ABOUT_DENTIST_CLOSEUP_IMAGE =
  '/src/assets/images/dr_aanya_face_closeup.jpg';

const GOOGLE_MAPS_JABALPUR_URL =
  'https://www.google.com/maps/search/?api=1&query=Wright+Town%2C+Jabalpur%2C+Madhya+Pradesh%2C+India';

const SECTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function isThankYouPath(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '/thank-you';
}

export default function App() {
  const [route, setRoute] = useState<'home' | 'thank-you'>(() =>
    isThankYouPath(window.location.pathname) ? 'thank-you' : 'home',
  );
  const [selectedTreatment, setSelectedTreatment] = useState<string>(
    TREATMENT_OPTIONS[0].label,
  );
  const [submittedRecord, setSubmittedRecord] =
    useState<SubmittedCheckupRecord | null>(null);

  useEffect(() => {
    function handlePopState() {
      setRoute(isThankYouPath(window.location.pathname) ? 'thank-you' : 'home');
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const scrollToSection = useCallback((sectionId?: string) => {
    if (!sectionId) {
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  const handleNavigateHome = useCallback(
    (sectionId?: string) => {
      if (route !== 'home') {
        window.history.pushState({}, '', '/');
        setRoute('home');
        requestAnimationFrame(() => {
          setTimeout(() => scrollToSection(sectionId), 40);
        });
      } else {
        scrollToSection(sectionId);
      }
    },
    [route, scrollToSection],
  );

  const handleSelectTreatment = useCallback((treatmentLabel: string) => {
    setSelectedTreatment(treatmentLabel);
    const formSection = document.getElementById('book-appointment');
    if (formSection) {
      formSection.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  const handleAppointmentSuccess = useCallback(
    (record: SubmittedCheckupRecord) => {
      setSubmittedRecord(record);
      window.history.pushState({}, '', '/thank-you');
      setRoute('thank-you');
      window.scrollTo({top: 0, behavior: 'instant'});
    },
    [],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7FAFE] text-[#102D55]">
        <Header onNavigateHome={handleNavigateHome} />

        {route === 'thank-you' ? (
          <ThankYouPage
            record={submittedRecord}
            onReturnHome={handleNavigateHome}
          />
        ) : (
          <main className="flex-1">
            {/* Interactive 4-Slide Bento Mosaic Hero Carousel */}
            <HeroBentoCarousel onNavigateSection={scrollToSection} />

            {/* About Dr. Aanya Mehta & Sample Patient Perspectives */}
            <section
              id="about"
              className="bg-white border-b border-[#E6EFF8] py-5 sm:py-10 lg:py-24 scroll-mt-16"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-stretch">
                  <motion.div
                    initial={{opacity: 0, y: 12}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.2}}
                    transition={{duration: 0.45, ease: SECTION_EASE}}
                    className="hidden lg:block lg:col-span-5"
                  >
                    <div className="relative overflow-hidden rounded-2xl border border-[#DCE8F7] bg-[#F2F7FC] h-full min-h-[450px]">
                      <ClinicImage
                        src={ABOUT_DENTIST_IMAGE}
                        alt="Portrait of Dr. Aanya Mehta at Dental Care in Wright Town, Jabalpur"
                        fallbackTitle="Dr. Aanya Mehta"
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#102D55]/85 via-[#102D55]/40 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                        <p className="font-display text-2xl font-bold tracking-tight">
                          Dr. Aanya Mehta
                        </p>
                        <p className="text-sm text-[#D9F3F2] mt-0.5">
                          Lead Dentist
                          <span aria-hidden="true" className="mx-2 text-white/50">
                            ·
                          </span>
                          Wright Town, Jabalpur
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{opacity: 0, y: 12}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.2}}
                    transition={{duration: 0.45, delay: 0.06, ease: SECTION_EASE}}
                    className="lg:col-span-7 flex flex-col justify-center gap-4 sm:gap-5 lg:gap-7 rounded-2xl bg-gradient-to-br from-[#F7FAFE] via-white to-[#EDF6FD] border border-[#E2ECF8] p-4 sm:p-6 lg:p-10"
                  >
                    <div className="space-y-3 sm:space-y-4">
                      <div className="flex items-center gap-3.5 sm:gap-4 lg:block">
                        <div className="lg:hidden w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-[#DCE8F7] bg-[#F2F7FC] shrink-0">
                          <ClinicImage
                            src={ABOUT_DENTIST_CLOSEUP_IMAGE}
                            alt="Close-up portrait of Dr. Aanya Mehta, Lead Dentist at Dental Care"
                            fallbackTitle="Dr. Aanya Mehta"
                            loading="eager"
                            className="w-full h-full object-cover object-center"
                          />
                        </div>

                        <div className="space-y-0.5 sm:space-y-1 lg:space-y-3">
                          <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                            Lead Dentist
                          </p>
                          <h2 className="font-display text-xl sm:text-3xl lg:text-[2.75rem] font-bold leading-[1.1] lg:leading-[1.08] tracking-tight text-[#102D55] [text-wrap:balance]">
                            Dr. Aanya Mehta
                          </h2>
                          <p className="lg:hidden text-xs text-[#526174]">
                            Wright Town, Jabalpur
                          </p>
                        </div>
                      </div>

                      <p className="text-sm sm:text-base text-[#526174] leading-relaxed">
                        Dr. Aanya Mehta provides calm, gentle dental care with clear guidance—helping every patient feel comfortable and confident in their smile.
                      </p>
                    </div>

                    <dl className="divide-y divide-[#DCEAF8] border-y border-[#DCEAF8] text-sm">
                      <div className="hidden lg:flex py-3.5 flex-row justify-between gap-4">
                        <dt className="text-[#526174]">Care Philosophy</dt>
                        <dd className="font-semibold text-[#102D55]">
                          Gentle, Unhurried &amp; Transparent Care
                        </dd>
                      </div>
                      <div className="hidden lg:flex py-3.5 flex-row justify-between gap-4">
                        <dt className="text-[#526174]">Core Focus</dt>
                        <dd className="font-medium text-[#102D55]">
                          Preventive Checkups, Restorative &amp; Everyday Smile Care
                        </dd>
                      </div>
                      <div className="py-2.5 sm:py-3.5 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                        <dt className="text-xs sm:text-sm text-[#526174]">Consultation Hours</dt>
                        <dd className="text-xs sm:text-sm font-medium text-[#102D55] tabular-nums">
                          Mon – Sat, 10:00 AM – 7:00 PM (Closed Sunday)
                        </dd>
                      </div>
                    </dl>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* Treatments Section */}
            <section
              id="treatments"
              className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-14 lg:py-24 scroll-mt-16"
            >
              <motion.div
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.45, ease: SECTION_EASE}}
                className="text-center max-w-xl mx-auto mb-5 sm:mb-10 lg:mb-12"
              >
                <h2 className="inline-flex items-center justify-center gap-2.5 sm:gap-3 font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#102D55]">
                  <span>Our Treatments</span>
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="w-6 h-6 sm:w-8 sm:h-8 text-[#347BC2] shrink-0"
                  >
                    <path d="M7.5 4.2c-2.3 0-3.8 1.9-3.8 4.6 0 2.7 1.3 4.6 2.2 7.8.5 1.6 1.1 2.4 1.9 2.4.7 0 1.2-.8 1.7-2.6.4-1.3 1-2.1 2.5-2.1s2.1.8 2.5 2.1c.5 1.8 1 2.6 1.7 2.6.8 0 1.4-.8 1.9-2.4.9-3.2 2.2-5.1 2.2-7.8 0-2.7-1.5-4.6-3.8-4.6-1.5 0-2.6.7-3.5 1.3a2.1 2.1 0 0 1-2 0C10.1 4.9 9 4.2 7.5 4.2Z" />
                  </svg>
                </h2>
              </motion.div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
                {TREATMENT_OPTIONS.map((treatment, index) => {
                  const isSelected = selectedTreatment === treatment.label;

                  return (
                    <motion.button
                      key={treatment.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectTreatment(treatment.label)}
                      initial={{opacity: 0, y: 12}}
                      whileInView={{opacity: 1, y: 0}}
                      viewport={{once: true, amount: 0.15}}
                      transition={{
                        duration: 0.4,
                        delay: Math.min(index * 0.05, 0.25),
                        ease: SECTION_EASE,
                      }}
                      className={`group relative overflow-hidden rounded-xl sm:rounded-2xl border w-full text-left flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-18px_rgba(16,45,85,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2] ${
                        isSelected
                          ? 'bg-[#EAF6F9] border-[#347BC2] ring-1 ring-[#347BC2]/25'
                          : 'bg-white border-[#DCE8F7] hover:border-[#8DB9E8]'
                      }`}
                    >
                      {/* Clear Zoomed Treatment Visual Showcase */}
                      <div
                        className={`relative h-[104px] sm:h-[168px] w-full overflow-hidden bg-[#F2F7FC] shrink-0 border-b ${
                          isSelected ? 'border-[#BDD8F2]' : 'border-[#DCE8F7]'
                        }`}
                      >
                        <ClinicImage
                          src={treatment.image}
                          alt={treatment.imageAlt}
                          fallbackTitle={treatment.label}
                          loading="lazy"
                          className={`w-full h-full object-cover transition-transform duration-500 ${treatment.imageClassName}`}
                        />
                      </div>

                      <div className="relative z-10 px-3 py-2.5 sm:px-5 sm:py-4 flex-1 flex flex-col justify-center sm:space-y-1">
                        <h3 className="font-display text-[13px] leading-snug sm:text-[17px] font-bold tracking-tight text-[#102D55] group-hover:text-[#347BC2] transition-colors">
                          {treatment.label}
                        </h3>
                        <p className="hidden sm:block text-[13px] leading-relaxed text-[#526174]">
                          {treatment.summary}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* Appointment Booking Section */}
            <section
              id="book-appointment"
              className="relative overflow-hidden bg-[#F8FBFF] border-t border-[#E6EFF8] py-10 sm:py-14 lg:py-24 scroll-mt-16"
            >
              {/* Minimalist Architectural Line-Art Backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                <svg
                  viewBox="0 0 1440 860"
                  fill="none"
                  preserveAspectRatio="xMidYMid slice"
                  className="w-full h-full"
                >
                  <defs>
                    <radialGradient
                      id="bookingGlowLeft"
                      cx="0"
                      cy="0"
                      r="1"
                      gradientUnits="userSpaceOnUse"
                      gradientTransform="translate(220 210) rotate(35) scale(520 420)"
                    >
                      <stop stopColor="#E5F1FF" stopOpacity="0.95" />
                      <stop offset="1" stopColor="#F8FBFF" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient
                      id="bookingGlowRight"
                      cx="0"
                      cy="0"
                      r="1"
                      gradientUnits="userSpaceOnUse"
                      gradientTransform="translate(1220 650) rotate(-25) scale(540 420)"
                    >
                      <stop stopColor="#D9F3F2" stopOpacity="0.85" />
                      <stop offset="1" stopColor="#F8FBFF" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <rect width="1440" height="860" fill="url(#bookingGlowLeft)" />
                  <rect width="1440" height="860" fill="url(#bookingGlowRight)" />

                  {/* Minimalist flowing smile-inspired architectural curves */}
                  <path
                    d="M-60 540C260 660 520 320 790 420C1060 520 1240 310 1500 220"
                    stroke="#BBD7F2"
                    strokeWidth="1.25"
                    strokeOpacity="0.65"
                  />
                  <path
                    d="M-60 585C270 705 535 370 805 468C1075 566 1255 360 1500 272"
                    stroke="#D2E6F8"
                    strokeWidth="1"
                    strokeOpacity="0.8"
                  />

                  {/* Subtle architectural concentric arcs on outer margins */}
                  <circle
                    cx="130"
                    cy="210"
                    r="165"
                    stroke="#C7DFF5"
                    strokeWidth="1"
                    strokeOpacity="0.55"
                  />
                  <circle
                    cx="130"
                    cy="210"
                    r="230"
                    stroke="#DCEBFA"
                    strokeWidth="1"
                    strokeOpacity="0.55"
                  />
                  <circle
                    cx="1320"
                    cy="640"
                    r="185"
                    stroke="#BFE3E5"
                    strokeWidth="1"
                    strokeOpacity="0.65"
                  />
                  <circle
                    cx="1320"
                    cy="640"
                    r="255"
                    stroke="#D8EEF0"
                    strokeWidth="1"
                    strokeOpacity="0.6"
                  />
                </svg>
              </div>

              <motion.div
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.45, ease: SECTION_EASE}}
                className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8"
              >
                <div className="text-center max-w-xl mx-auto">
                  <h2 className="inline-flex items-center justify-center gap-2.5 sm:gap-3 font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#102D55]">
                    <span>Book Your Appointment.</span>
                    <CalendarCheck
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="w-6 h-6 sm:w-8 sm:h-8 text-[#347BC2] shrink-0"
                    />
                  </h2>
                </div>

                <CheckupForm
                  selectedTreatment={selectedTreatment}
                  onTreatmentChange={setSelectedTreatment}
                  onSuccess={handleAppointmentSuccess}
                />
              </motion.div>
            </section>

            {/* Contact & Clinic Details Section */}
            <section
              id="contact"
              className="bg-white border-t border-[#E6EFF8] py-7 sm:py-12 lg:py-16 scroll-mt-16"
            >
              <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8">
                <div className="text-center max-w-xl mx-auto space-y-1 sm:space-y-1.5">
                  <h2 className="inline-flex items-center justify-center gap-2.5 sm:gap-3 font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#102D55]">
                    <span>Contact &amp; Location</span>
                    <MapPin
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="w-6 h-6 sm:w-8 sm:h-8 text-[#347BC2] shrink-0"
                    />
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                    Visit Dental Care.
                  </p>
                </div>

                <dl className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:grid-cols-2 border-y border-[#E6EFF8] text-xs sm:text-sm">
                  <div className="col-span-2 sm:col-span-1 py-3 sm:py-5 sm:pr-8 flex items-start gap-3 sm:gap-4 border-b border-[#E6EFF8] sm:border-r">
                    <MapPin
                      className="w-4 h-4 sm:w-5 sm:h-5 text-[#347BC2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 sm:space-y-1">
                      <dt className="font-display font-semibold text-[#102D55]">
                        Clinic Location
                      </dt>
                      <dd className="text-[#526174]">
                        Wright Town, Jabalpur, Madhya Pradesh, India
                      </dd>
                      <dd className="pt-0.5">
                        <a
                          href={GOOGLE_MAPS_JABALPUR_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#347BC2] hover:text-[#102D55] hover:underline underline-offset-4 transition-colors"
                        >
                          <span>View on Google Maps</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="col-span-1 py-3 pr-2.5 sm:py-5 sm:pr-0 sm:pl-8 flex items-start gap-2 sm:gap-4 border-b border-r sm:border-r-0 border-[#E6EFF8]">
                    <Phone
                      className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#347BC2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 sm:space-y-1 min-w-0">
                      <dt className="font-display font-semibold text-[#102D55]">
                        Phone
                      </dt>
                      <dd className="text-[11px] sm:text-sm text-[#526174] tabular-nums whitespace-nowrap">
                        +91 89674578**
                      </dd>
                    </div>
                  </div>

                  <div className="col-span-1 py-3 pl-2.5 sm:py-5 sm:pl-0 sm:pr-8 flex items-start gap-2 sm:gap-4 border-b sm:border-b-0 sm:border-r border-[#E6EFF8]">
                    <Mail
                      className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#347BC2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 sm:space-y-1 min-w-0">
                      <dt className="font-display font-semibold text-[#102D55]">
                        Email
                      </dt>
                      <dd className="text-[11px] sm:text-sm text-[#526174] whitespace-nowrap">
                        hello@dentalcare.com
                      </dd>
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-1 py-3 sm:py-5 sm:pl-8 flex items-start gap-3 sm:gap-4">
                    <Clock
                      className="w-4 h-4 sm:w-5 sm:h-5 text-[#347BC2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 sm:space-y-1">
                      <dt className="font-display font-semibold text-[#102D55]">
                        Opening Hours
                      </dt>
                      <dd className="text-[#526174] tabular-nums">
                        Monday – Saturday: 10:00 AM – 7:00 PM
                        <span className="sm:hidden"> · Sunday: Closed</span>
                      </dd>
                      <dd className="hidden sm:block text-[#526174]">
                        Sunday: Closed
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </section>
          </main>
        )}
      </div>
    </MotionConfig>
  );
}
