import {ArrowLeft, CalendarPlus, CheckCircle2} from 'lucide-react';
import {type SubmittedCheckupRecord} from '../types/checkup';

interface ThankYouPageProps {
  record: SubmittedCheckupRecord | null;
  onReturnHome: (sectionId?: string) => void;
}

function formatSubmittedTimestamp(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

function formatPreferredDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) {
    return dateStr;
  }
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function ThankYouPage({record, onReturnHome}: ThankYouPageProps) {
  const firstName = record?.name.trim().split(/\s+/)[0] || '';

  return (
    <main className="min-h-[calc(100vh-4rem)] py-16 sm:py-24 px-5 sm:px-6 bg-gradient-to-b from-[#E5F1FF]/55 via-[#F7FAFE] to-[#F7FAFE]">
      <div className="max-w-3xl mx-auto space-y-10">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2.5 text-sm font-medium text-[#347BC2]">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Appointment Request Received</span>
            {record?.referenceId && (
              <>
                <span aria-hidden="true" className="text-[#8DB9E8]">
                  ·
                </span>
                <span className="font-mono text-xs text-[#526174] tabular-nums">
                  Ref {record.referenceId}
                </span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102D55] [text-wrap:balance]">
            {firstName
              ? `Thank you, ${firstName}. Your appointment request has been sent.`
              : 'Thank you. Your appointment request has been received.'}
          </h1>

          <p className="text-base text-[#526174] leading-relaxed max-w-2xl">
            Thank you for reaching out to Dental Care in Wright Town, Jabalpur. Dr. Aanya Mehta&apos;s clinic desk has received your appointment request and will follow up to confirm your visit time.
          </p>
        </div>

        {record && (
          <section
            aria-label="Submitted appointment summary"
            className="bg-white border border-[#DCE8F7] rounded-2xl shadow-[0_12px_32px_-18px_rgba(16,45,85,0.12)] divide-y divide-[#E5F1FF]"
          >
            <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-[#102D55]">
                Request Summary
              </h2>
              <span className="text-xs text-[#526174] tabular-nums">
                Submitted {formatSubmittedTimestamp(record.submittedAt)}
              </span>
            </div>

            <dl className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
              <div>
                <dt className="text-xs text-[#526174] mb-1">Patient Name</dt>
                <dd className="font-medium text-[#102D55]">{record.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526174] mb-1">Selected Treatment</dt>
                <dd className="font-medium text-[#102D55]">{record.treatmentType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526174] mb-1">Email Address</dt>
                <dd className="font-medium text-[#102D55] break-all">{record.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#526174] mb-1">Phone Number</dt>
                <dd className="font-medium text-[#102D55] tabular-nums">{record.phone}</dd>
              </div>
              {record.preferredDate && (
                <div>
                  <dt className="text-xs text-[#526174] mb-1">Preferred Date</dt>
                  <dd className="font-medium text-[#102D55] tabular-nums">
                    {formatPreferredDate(record.preferredDate)}
                  </dd>
                </div>
              )}
              {record.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#526174] mb-1">Additional Information</dt>
                  <dd className="text-[#526174] leading-relaxed whitespace-pre-line">
                    {record.notes}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="button"
            onClick={() => onReturnHome()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] text-sm font-semibold text-white bg-[#347BC2] hover:bg-[#2664A3] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to Home</span>
          </button>

          <button
            type="button"
            onClick={() => onReturnHome('book-appointment')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] text-sm font-semibold text-[#102D55] bg-white border border-[#C7DCF3] hover:border-[#8DB9E8] hover:bg-[#F7FAFE] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
          >
            <CalendarPlus className="w-4 h-4 text-[#347BC2]" aria-hidden="true" />
            <span>Book Another Appointment</span>
          </button>
        </div>
      </div>
    </main>
  );
}
