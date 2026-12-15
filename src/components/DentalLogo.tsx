interface DentalLogoProps {
  className?: string;
  inverted?: boolean;
}

export function DentalLogo({
  className = '',
  inverted = false,
}: DentalLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        aria-hidden="true"
        className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 ${
          inverted
            ? 'bg-white/10 text-[#9BE2E6]'
            : 'bg-[#E5F1FF] text-[#347BC2]'
        }`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7.5 4.2c-2.3 0-3.8 1.9-3.8 4.6 0 2.7 1.3 4.6 2.2 7.8.5 1.6 1.1 2.4 1.9 2.4.7 0 1.2-.8 1.7-2.6.4-1.3 1-2.1 2.5-2.1s2.1.8 2.5 2.1c.5 1.8 1 2.6 1.7 2.6.8 0 1.4-.8 1.9-2.4.9-3.2 2.2-5.1 2.2-7.8 0-2.7-1.5-4.6-3.8-4.6-1.5 0-2.6.7-3.5 1.3a2.1 2.1 0 0 1-2 0C10.1 4.9 9 4.2 7.5 4.2Z" />
        </svg>
      </span>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          inverted ? 'text-white' : 'text-[#102D55]'
        }`}
      >
        Dental Care
      </span>
    </span>
  );
}
