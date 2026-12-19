import {Clock, MapPin, Stethoscope} from 'lucide-react';
import {ClinicImage} from './ClinicImage';

interface HeroBentoCarouselProps {
  onNavigateSection: (sectionId: string) => void;
}

const QUICK_CARE_ITEMS = [
  'Checkups & Gentle Cleaning',
  'Teeth Whitening & Polish',
  'Fillings, Crowns & Root Canal',
  'Aligners & Urgent Toothache Care',
];

export function HeroBentoCarousel({onNavigateSection}: HeroBentoCarouselProps) {
  return (
    <section
      id="home"
      aria-label="Dental Care hero showcase"
      className="hidden lg:block bg-transparent"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-3 pb-4 sm:pt-4 sm:pb-4 lg:pt-4 lg:pb-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-3.5 lg:h-[620px]">
          {/* Left Column: Clinic Space Photo (desktop only) + Practical Clinic Info */}
          <div className="order-2 lg:order-1 lg:col-span-3 lg:grid lg:grid-cols-1 lg:grid-rows-2 lg:gap-3.5 lg:h-full lg:min-h-0">
            <div className="hidden lg:block overflow-hidden rounded-xl border border-[#DCE8F7] bg-[#F2F7FC] lg:h-full lg:min-h-0">
              <ClinicImage
                src="/src/assets/images/hero_jabalpur_clinic_exterior_1797324308991.jpg"
                alt="Exterior storefront of Dental Care by Dr. Aanya Mehta with navy signboard, glass entrance, and granite steps in Wright Town, Jabalpur"
                fallbackTitle="Dental Care Clinic Exterior"
                loading="eager"
                className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
              />
            </div>

            <div className="rounded-xl p-5 flex flex-col justify-between gap-3.5 bg-white/85 backdrop-blur-sm border border-[#D4E6F8] h-full min-h-0 overflow-hidden">
              <div className="space-y-3 lg:space-y-3.5">
                <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#102D55]">
                  Clinic Details
                </h2>

                <ul className="space-y-2 lg:space-y-2.5 text-sm text-[#43566B]">
                  <li className="flex items-start gap-2.5">
                    <Stethoscope
                      className="w-4 h-4 text-[#347BC2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="font-medium text-[#102D55]">
                      Dr. Aanya Mehta
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MapPin
                      className="w-4 h-4 text-[#347BC2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>Wright Town, Jabalpur</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock
                      className="w-4 h-4 text-[#347BC2] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">
                      Mon – Sat, 10 AM – 7 PM
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onNavigateSection('contact')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#102D55] hover:bg-[#347BC2] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
                >
                  <span>Location &amp; Contact</span>
                </button>
              </div>
            </div>
          </div>

          {/* Center Dominant Focal Editorial Card (Compact on mobile, Full photo card on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-6 relative overflow-hidden rounded-xl border border-[#DCE8F7] lg:border-[#E5EFFA] bg-gradient-to-br from-[#F5FAFF] via-white to-[#EAF4FB] lg:bg-none lg:bg-[#F2F7FC] lg:h-full">
            <ClinicImage
              src="/src/assets/images/bento_smile_hero_1797312123981.jpg"
              alt="Warm natural smile portrait representing comfortable preventive dental care"
              fallbackTitle="Natural Healthy Smile"
              loading="eager"
              className="hidden lg:block w-full h-full object-cover object-top"
            />

            {/* Luminous white editorial bottom scrim for high text contrast (desktop photo overlay) */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-0 bg-gradient-to-t from-white via-white/90 via-[36%] to-transparent"
            />

            <div className="relative p-5 sm:p-7 space-y-3 lg:space-y-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:p-9">
              <h1 className="font-display text-[1.75rem] sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.08] lg:leading-[1.06] tracking-tight text-[#102D55] [text-wrap:balance] max-w-lg">
                Confidence starts with a smile
              </h1>

              <p className="text-sm sm:text-[15px] text-[#526174] leading-relaxed max-w-md">
                Led by Dr. Aanya Mehta in Wright Town, Jabalpur — discover personalized dental care in a calm, welcoming studio.
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateSection('book-appointment')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#102D55] hover:bg-[#347BC2] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
                >
                  <span>Book an Appointment</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Dental Services Overview + Treatment Suite Photo (desktop only) */}
          <div className="hidden lg:grid lg:order-3 lg:col-span-3 lg:grid-cols-1 lg:grid-rows-2 gap-3.5 lg:h-full lg:min-h-0">
            <div className="rounded-xl p-5 flex flex-col justify-between gap-3.5 bg-gradient-to-br from-[#D9F3F2]/90 via-[#E8F4FF]/90 to-white/90 backdrop-blur-sm border border-[#CDE3F4] h-full min-h-0 overflow-hidden">
              <div className="space-y-3">
                <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#102D55]">
                  Complete Dental Care
                </h2>

                <ul className="divide-y divide-[#C8DFEE]/70 text-xs sm:text-[13px] font-medium text-[#374B61]">
                  {QUICK_CARE_ITEMS.map((item) => (
                    <li key={item} className="py-2 first:pt-0 last:pb-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onNavigateSection('treatments')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#102D55] hover:bg-[#347BC2] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
                >
                  <span>View Treatments</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#DCE8F7] bg-[#F2F7FC] lg:h-full lg:min-h-0">
              <ClinicImage
                src="/src/assets/images/hero_clinic_interior_1797324900027.jpg"
                alt="Bright, spotless modern dental treatment suite inside Dental Care with an ice-blue and navy ergonomic dental chair, natural wood cabinetry, and daylight windows"
                fallbackTitle="Modern Dental Treatment Suite"
                loading="eager"
                className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
