import {useCallback, useEffect, useState} from 'react';
import {MotionConfig, motion} from 'motion/react';
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  Clock,
  ExternalLink,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ScanLine,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {Header} from './components/Header';
import {DentalLogo} from './components/DentalLogo';
import {ClinicImage} from './components/ClinicImage';
import {CheckupForm} from './components/CheckupForm';
import {ThankYouPage} from './components/ThankYouPage';
import {
  type SubmittedCheckupRecord,
  TREATMENT_OPTIONS,
  type TreatmentIconKey,
} from './types/checkup';

const HERO_DENTIST_IMAGE =
  '/src/assets/images/hero_aanya_portrait_1796374626178.jpg';
const ABOUT_DENTIST_IMAGE =
  '/src/assets/images/about_dentist_portrait_1796372524995.jpg';

const GOOGLE_MAPS_JABALPUR_URL =
  'https://www.google.com/maps/search/?api=1&query=Wright+Town%2C+Jabalpur%2C+Madhya+Pradesh%2C+India';

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'Dr. Aanya Mehta took the time to walk through my routine checkup step by step before starting. The studio felt calm, clean, and completely unrushed.',
    author: 'Rohan Verma',
    context: 'Wright Town, Jabalpur · Sample Demo Entry',
  },
  {
    quote:
      'Booking my checkup online was straightforward, and everything from the consultation to the follow-up care plan was explained in clear, simple language.',
    author: 'Neha Tiwari',
    context: 'Civil Lines, Jabalpur · Sample Demo Entry',
  },
];

const SECTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function isThankYouPath(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '/thank-you';
}

function TreatmentIcon({icon}: {icon: TreatmentIconKey}) {
  const iconClass = 'w-5 h-5 text-[#347BC2]';
  switch (icon) {
    case 'checkup':
      return <ClipboardCheck className={iconClass} aria-hidden="true" />;
    case 'whitening':
      return <Sun className={iconClass} aria-hidden="true" />;
    case 'restorative':
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case 'aligners':
      return <ScanLine className={iconClass} aria-hidden="true" />;
    case 'crown':
      return <HeartPulse className={iconClass} aria-hidden="true" />;
    case 'emergency':
      return <Clock className={iconClass} aria-hidden="true" />;
  }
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
            {/* Hero Section */}
            <section
              id="home"
              className="bg-gradient-to-b from-[#E5F1FF]/80 via-[#F7FAFE] to-[#F7FAFE] border-b border-[#E2ECF8]"
            >
              <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                  <motion.div
                    initial={{opacity: 0, y: 12}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 0.45, ease: SECTION_EASE}}
                    className="lg:col-span-6 space-y-6"
                  >
                    <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                      Dental Care
                      <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                        ·
                      </span>
                      Wright Town, Jabalpur
                    </p>

                    <h1 className="font-display text-[clamp(2.25rem,4.3vw,3.65rem)] font-bold leading-[1.08] tracking-tight text-[#102D55] [text-wrap:balance]">
                      Confidence Starts With a Healthy Smile.
                    </h1>

                    <p className="text-base sm:text-lg text-[#526174] leading-relaxed max-w-xl">
                      Experience thoughtful, modern dental care designed around your comfort, health, and confidence.
                    </p>

                    <p className="text-sm font-medium text-[#102D55]/85">
                      Led by Dr. Aanya Mehta
                      <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                        ·
                      </span>
                      Your Smile Deserves Exceptional Care.
                    </p>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => scrollToSection('book-appointment')}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm font-semibold text-white bg-[#347BC2] hover:bg-[#2664A3] active:bg-[#1E5287] rounded-xl shadow-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
                      >
                        <span>Book an Appointment</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => scrollToSection('treatments')}
                        className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] text-sm font-semibold text-[#102D55] bg-white border border-[#C7DCF3] hover:border-[#8DB9E8] hover:bg-[#F7FAFE] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
                      >
                        Explore Treatments
                      </button>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{opacity: 0, y: 14}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 0.55, delay: 0.08, ease: SECTION_EASE}}
                    className="lg:col-span-6"
                  >
                    <figure className="overflow-hidden rounded-2xl border border-[#DCE8F7] bg-white shadow-[0_22px_50px_-24px_rgba(16,45,85,0.22)]">
                      <ClinicImage
                        src={HERO_DENTIST_IMAGE}
                        alt="Dr. Aanya Mehta smiling inside the bright Dental Care studio in Wright Town, Jabalpur"
                        fallbackTitle="Dr. Aanya Mehta — Dental Care"
                        loading="eager"
                        className="w-full aspect-[4/3] object-cover object-top"
                      />
                      <figcaption className="px-5 py-3.5 border-t border-[#E5F1FF] flex items-center justify-between gap-4 text-xs sm:text-sm">
                        <span className="font-display font-semibold text-[#102D55]">
                          Dr. Aanya Mehta
                        </span>
                        <span className="text-[#526174]">
                          Lead Dentist · Wright Town, Jabalpur
                        </span>
                      </figcaption>
                    </figure>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* Treatments Section */}
            <section
              id="treatments"
              className="max-w-6xl mx-auto px-5 sm:px-6 py-16 lg:py-24 scroll-mt-16"
            >
              <motion.div
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.45, ease: SECTION_EASE}}
                className="max-w-2xl space-y-3 mb-12"
              >
                <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                  Treatments
                  <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                    ·
                  </span>
                  Comprehensive Care
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#102D55] [text-wrap:balance]">
                  Dental Care for Every Smile.
                </h2>
                <p className="text-base text-[#526174] leading-relaxed">
                  Explore our dental treatments, designed to help you maintain a healthy and confident smile.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {TREATMENT_OPTIONS.map((treatment, index) => {
                  const isSelected = selectedTreatment === treatment.label;

                  return (
                    <motion.article
                      key={treatment.id}
                      initial={{opacity: 0, y: 12}}
                      whileInView={{opacity: 1, y: 0}}
                      viewport={{once: true, amount: 0.15}}
                      transition={{
                        duration: 0.4,
                        delay: Math.min(index * 0.05, 0.25),
                        ease: SECTION_EASE,
                      }}
                      className={`group bg-white rounded-2xl border p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-18px_rgba(16,45,85,0.16)] ${
                        isSelected
                          ? 'border-[#347BC2] ring-1 ring-[#347BC2]/20'
                          : 'border-[#DCE8F7] hover:border-[#8DB9E8]'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="w-11 h-11 rounded-xl bg-[#E5F1FF] inline-flex items-center justify-center">
                          <TreatmentIcon icon={treatment.icon} />
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-display text-lg font-bold tracking-tight text-[#102D55]">
                            {treatment.label}
                          </h3>
                          <p className="text-sm text-[#526174] leading-relaxed">
                            {treatment.summary}
                          </p>
                        </div>
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => handleSelectTreatment(treatment.label)}
                          className={`inline-flex items-center gap-1.5 text-sm font-semibold min-h-[40px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#347BC2] rounded-sm ${
                            isSelected
                              ? 'text-[#102D55]'
                              : 'text-[#347BC2] hover:text-[#102D55]'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-4 h-4 text-[#347BC2]" aria-hidden="true" />
                              <span>Selected — Book Now</span>
                            </>
                          ) : (
                            <>
                              <span>Learn More</span>
                              <ArrowRight
                                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </>
                          )}
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>

            {/* About the Dentist Section */}
            <section
              id="about"
              className="bg-white border-y border-[#E2ECF8] py-16 lg:py-24 scroll-mt-16"
            >
              <div className="max-w-6xl mx-auto px-5 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                  <motion.div
                    initial={{opacity: 0, y: 12}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.2}}
                    transition={{duration: 0.45, ease: SECTION_EASE}}
                    className="lg:col-span-5"
                  >
                    <div className="overflow-hidden rounded-2xl border border-[#DCE8F7] bg-[#F7FAFE]">
                      <ClinicImage
                        src={ABOUT_DENTIST_IMAGE}
                        alt="Dr. Aanya Mehta reviewing dental care plans at her desk in Wright Town, Jabalpur"
                        fallbackTitle="Dr. Aanya Mehta Consultation Room"
                        loading="lazy"
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{opacity: 0, y: 12}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.2}}
                    transition={{duration: 0.45, delay: 0.06, ease: SECTION_EASE}}
                    className="lg:col-span-7 space-y-6"
                  >
                    <div className="space-y-3">
                      <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                        Meet Your Dentist
                        <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                          ·
                        </span>
                        Wright Town, Jabalpur
                      </p>
                      <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#102D55] [text-wrap:balance]">
                        Care That Puts You First.
                      </h2>
                      <p className="text-base text-[#526174] leading-relaxed">
                        Led by Dr. Aanya Mehta, Dental Care in Wright Town was envisioned as a calm, modern neighborhood clinic where every visit feels unhurried and reassuring.
                      </p>
                      <p className="text-base text-[#526174] leading-relaxed">
                        From routine preventive checkups to restorative and cosmetic care, Dr. Mehta focuses on listening closely, explaining every step in plain language, and tailoring each treatment plan around patient comfort.
                      </p>
                    </div>

                    <dl className="divide-y divide-[#E5F1FF] border-y border-[#E2ECF8] text-sm">
                      <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                        <dt className="text-[#526174]">Lead Dentist</dt>
                        <dd className="font-semibold text-[#102D55]">
                          Dr. Aanya Mehta
                        </dd>
                      </div>
                      <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                        <dt className="text-[#526174]">Practice Philosophy</dt>
                        <dd className="font-medium text-[#102D55]">
                          Comfort-First, Clear Communication &amp; Preventive Care
                        </dd>
                      </div>
                      <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                        <dt className="text-[#526174]">Clinic Neighborhood</dt>
                        <dd className="font-medium text-[#102D55]">
                          Wright Town, Jabalpur, Madhya Pradesh
                        </dd>
                      </div>
                    </dl>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => scrollToSection('book-appointment')}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] text-sm font-semibold text-white bg-[#347BC2] hover:bg-[#2664A3] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
                      >
                        <span>Book an Appointment</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                </div>

                {/* Clearly Identified Sample Patient Stories (Demonstration Content) */}
                <motion.div
                  initial={{opacity: 0, y: 12}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.15}}
                  transition={{duration: 0.45, ease: SECTION_EASE}}
                  className="mt-16 pt-12 border-t border-[#E2ECF8] space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                        Sample Patient Perspectives
                        <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                          ·
                        </span>
                        Demonstration Content
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#102D55]">
                        Designed for a Calm Clinic Visit.
                      </h3>
                    </div>
                    <p className="text-xs text-[#526174]">
                      Illustrative sample quotes for portfolio preview — not genuine patient reviews.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {SAMPLE_TESTIMONIALS.map((item) => (
                      <figure
                        key={item.author}
                        className="bg-[#F7FAFE] border border-[#DCE8F7] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5"
                      >
                        <blockquote className="text-sm sm:text-base text-[#102D55]/90 leading-relaxed">
                          &ldquo;{item.quote}&rdquo;
                        </blockquote>
                        <figcaption className="text-xs sm:text-sm">
                          <p className="font-display font-semibold text-[#102D55]">
                            {item.author}
                          </p>
                          <p className="text-[#526174]">{item.context}</p>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Appointment Booking Section */}
            <section
              id="book-appointment"
              className="max-w-6xl mx-auto px-5 sm:px-6 py-16 lg:py-24 scroll-mt-16"
            >
              <motion.div
                initial={{opacity: 0, y: 12}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.45, ease: SECTION_EASE}}
                className="max-w-3xl mx-auto space-y-8"
              >
                <div className="text-center space-y-3 max-w-xl mx-auto">
                  <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                    Schedule Your Visit
                    <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                      ·
                    </span>
                    Wright Town, Jabalpur
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#102D55] [text-wrap:balance]">
                    Book Your Appointment.
                  </h2>
                  <p className="text-base text-[#526174] leading-relaxed">
                    Fill out the form below to request a consultation or checkup with Dr. Aanya Mehta.
                  </p>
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
              className="bg-white border-t border-[#E2ECF8] py-16 lg:py-24 scroll-mt-16"
            >
              <div className="max-w-6xl mx-auto px-5 sm:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                  <div className="lg:col-span-5 space-y-5">
                    <p className="text-xs sm:text-sm font-medium text-[#347BC2]">
                      Contact &amp; Location
                      <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                        ·
                      </span>
                      Wright Town, Jabalpur
                    </p>
                    <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#102D55] [text-wrap:balance]">
                      Visit Dental Care.
                    </h2>
                    <p className="text-base text-[#526174] leading-relaxed">
                      Conveniently located in Wright Town, Jabalpur. Reach out with questions about your visit or request an appointment online anytime.
                    </p>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => scrollToSection('book-appointment')}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] text-sm font-semibold text-white bg-[#347BC2] hover:bg-[#2664A3] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
                      >
                        <span>Request an Appointment</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <dl className="divide-y divide-[#E2ECF8] border-y border-[#E2ECF8] text-sm">
                      <div className="py-5 flex items-start gap-4">
                        <MapPin
                          className="w-5 h-5 text-[#347BC2] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <dt className="font-display font-semibold text-[#102D55]">
                            Clinic Location
                          </dt>
                          <dd className="text-[#526174]">
                            Wright Town, Jabalpur, Madhya Pradesh, India
                          </dd>
                          <dd className="pt-1">
                            <a
                              href={GOOGLE_MAPS_JABALPUR_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#347BC2] hover:text-[#102D55] hover:underline underline-offset-4 transition-colors"
                            >
                              <span>View Wright Town, Jabalpur on Google Maps</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          </dd>
                        </div>
                      </div>

                      <div className="py-5 flex items-start gap-4">
                        <Phone
                          className="w-5 h-5 text-[#347BC2] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <dt className="font-display font-semibold text-[#102D55]">
                            Phone Number
                          </dt>
                          <dd className="text-[#526174] tabular-nums">
                            +91 00000 00000
                            <span className="ml-2 text-xs text-[#526174]/75">
                              (Demo placeholder)
                            </span>
                          </dd>
                        </div>
                      </div>

                      <div className="py-5 flex items-start gap-4">
                        <Mail
                          className="w-5 h-5 text-[#347BC2] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <dt className="font-display font-semibold text-[#102D55]">
                            Email Address
                          </dt>
                          <dd className="text-[#526174]">
                            hello@dentalcare-demo.example
                          </dd>
                        </div>
                      </div>

                      <div className="py-5 flex items-start gap-4">
                        <Clock
                          className="w-5 h-5 text-[#347BC2] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <dt className="font-display font-semibold text-[#102D55]">
                            Opening Hours
                          </dt>
                          <dd className="text-[#526174] tabular-nums">
                            Monday – Saturday: 10:00 AM – 7:00 PM
                          </dd>
                          <dd className="text-[#526174]">
                            Sunday: Closed
                          </dd>
                        </div>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            </section>
          </main>
        )}

        {/* Footer */}
        <footer className="bg-[#F7FAFE] border-t border-[#E2ECF8] mt-auto">
          <div className="max-w-6xl mx-auto px-5 sm:px-6 py-10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-md">
                <DentalLogo />
                <p className="text-sm text-[#526174]">
                  Your Smile Deserves Exceptional Care. Modern dental care in Wright Town, Jabalpur, Madhya Pradesh.
                </p>
              </div>

              <nav
                aria-label="Footer navigation"
                className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#526174]"
              >
                <a
                  href="#home"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigateHome();
                  }}
                  className="hover:text-[#102D55] transition-colors whitespace-nowrap"
                >
                  Home
                </a>
                <a
                  href="#treatments"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigateHome('treatments');
                  }}
                  className="hover:text-[#102D55] transition-colors whitespace-nowrap"
                >
                  Treatments
                </a>
                <a
                  href="#about"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigateHome('about');
                  }}
                  className="hover:text-[#102D55] transition-colors whitespace-nowrap"
                >
                  About
                </a>
                <a
                  href="#contact"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigateHome('contact');
                  }}
                  className="hover:text-[#102D55] transition-colors whitespace-nowrap"
                >
                  Contact
                </a>
                <a
                  href="#book-appointment"
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigateHome('book-appointment');
                  }}
                  className="text-[#347BC2] hover:text-[#102D55] transition-colors whitespace-nowrap"
                >
                  Book Appointment
                </a>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E2ECF8] space-y-3 text-xs text-[#526174]">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <p className="tabular-nums">
                  Wright Town, Jabalpur, Madhya Pradesh
                  <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                    ·
                  </span>
                  hello@dentalcare-demo.example
                  <span aria-hidden="true" className="mx-2 text-[#8DB9E8]">
                    ·
                  </span>
                  +91 00000 00000
                </p>
                <p className="tabular-nums">
                  &copy; {new Date().getFullYear()} Dental Care. Portfolio Demo.
                </p>
              </div>
              <p className="text-[11px] text-[#526174]/80 leading-relaxed">
                Portfolio Demonstration Notice: Dental Care is a fictional dental clinic project built to demonstrate frontend design, form validation, and n8n workflow automation. It is not an operating medical practice, and contact details and sample quotes are demonstration placeholders.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
