import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {DentalLogo} from './DentalLogo';

interface HeaderProps {
  onNavigateHome: (sectionId?: string) => void;
}

const NAV_ITEMS = [
  {label: 'Home', sectionId: 'home'},
  {label: 'Treatments', sectionId: 'treatments'},
  {label: 'About', sectionId: 'about'},
  {label: 'Contact', sectionId: 'contact'},
];

export function Header({onNavigateHome}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleNavClick(sectionId?: string) {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2ECF8]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            handleNavClick();
          }}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#347BC2] rounded-md"
        >
          <DentalLogo />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#526174]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.sectionId}
              href={`#${item.sectionId}`}
              onClick={(event) => {
                event.preventDefault();
                handleNavClick(item.sectionId === 'home' ? undefined : item.sectionId);
              }}
              className="hover:text-[#102D55] hover:underline underline-offset-8 decoration-[#8DB9E8] transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#347BC2] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('book-appointment')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-[#347BC2] hover:bg-[#2664A3] active:bg-[#1E5287] rounded-lg shadow-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
          >
            Book Appointment
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#102D55] hover:bg-[#E5F1FF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-white border-b border-[#E2ECF8] px-5 pt-3 pb-5 space-y-4 shadow-sm"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.sectionId}
                href={`#${item.sectionId}`}
                onClick={(event) => {
                  event.preventDefault();
                  handleNavClick(item.sectionId === 'home' ? undefined : item.sectionId);
                }}
                className="px-3 py-3 min-h-[44px] flex items-center text-sm font-medium text-[#102D55] hover:bg-[#F7FAFE] rounded-lg transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => handleNavClick('book-appointment')}
            className="w-full inline-flex items-center justify-center px-5 py-3 min-h-[46px] text-sm font-semibold text-white bg-[#347BC2] hover:bg-[#2664A3] rounded-lg transition-colors cursor-pointer"
          >
            Book Appointment
          </button>
        </div>
      )}
    </header>
  );
}
