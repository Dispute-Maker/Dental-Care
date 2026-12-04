import {useState} from 'react';

interface ClinicImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  loading?: 'eager' | 'lazy';
  className?: string;
}

export function ClinicImage({
  src,
  alt,
  fallbackTitle,
  loading = 'lazy',
  className = '',
}: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E5F1FF] via-[#F7FAFE] to-white text-[#526174] p-8 text-center ${className}`}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-[#347BC2] mb-3"
        >
          <path d="M7 4c-2.5 0-4 2-4 5 0 3 1.5 5 2.5 8.5.5 1.7 1.2 2.5 2 2.5s1.3-.9 1.8-2.8c.4-1.4 1.1-2.2 2.7-2.2s2.3.8 2.7 2.2c.5 1.9 1 2.8 1.8 2.8s1.5-.8 2-2.5C19.5 14 21 12 21 9c0-3-1.5-5-4-5-1.7 0-2.8.8-3.8 1.4a2.4 2.4 0 0 1-2.4 0C9.8 4.8 8.7 4 7 4Z" />
        </svg>
        <p className="font-display text-sm font-semibold text-[#102D55]">
          {fallbackTitle}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
