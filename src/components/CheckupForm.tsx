import {type FormEvent, useEffect, useState} from 'react';
import {AlertCircle, ChevronDown, Loader2} from 'lucide-react';
import {
  type CheckupFormData,
  FORM_TREATMENT_CHOICES,
  type SubmittedCheckupRecord,
} from '../types/checkup';

interface CheckupFormProps {
  selectedTreatment: string;
  onTreatmentChange: (treatment: string) => void;
  onSuccess: (record: SubmittedCheckupRecord) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function CheckupForm({
  selectedTreatment,
  onTreatmentChange,
  onSuccess,
}: CheckupFormProps) {
  const [formData, setFormData] = useState<CheckupFormData>({
    name: '',
    email: '',
    phone: '',
    treatmentType: selectedTreatment || FORM_TREATMENT_CHOICES[0],
    preferredDate: '',
    notes: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedTreatment) {
      setFormData((prev) => ({...prev, treatmentType: selectedTreatment}));
      setFieldErrors((prev) => {
        if (!prev.treatmentType) {
          return prev;
        }
        const next = {...prev};
        delete next.treatmentType;
        return next;
      });
    }
  }, [selectedTreatment]);

  const todayIso = new Date().toISOString().split('T')[0];

  function updateField<K extends keyof CheckupFormData>(
    key: K,
    value: CheckupFormData[K],
  ) {
    setFormData((prev) => ({...prev, [key]: value}));
    if (key === 'treatmentType') {
      onTreatmentChange(value);
    }
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = {...prev};
        delete next[key];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  }

  function validateLocally(data: CheckupFormData): Record<string, string> {
    const errors: Record<string, string> = {};
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim();
    const trimmedPhone = data.phone.trim();

    if (trimmedName.length < 2) {
      errors.name = 'Please enter your full name.';
    } else if (trimmedName.length > 120) {
      errors.name = 'Name must be 120 characters or fewer.';
    }

    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    const digits = trimmedPhone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.phone = 'Please enter a valid phone number (7 to 15 digits).';
    }

    if (!data.treatmentType) {
      errors.treatmentType = 'Please choose a treatment type.';
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const localErrors = validateLocally(formData);
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setSubmitError('Please review the highlighted fields before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    try {
      const response = await fetch('/api/checkup-inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          treatmentType: formData.treatmentType,
          preferredDate: formData.preferredDate,
          notes: formData.notes.trim(),
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        referenceId?: string;
        submittedAt?: string;
        delivery?: {
          n8n?: boolean;
          appsScript?: boolean;
        };
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || !payload?.ok) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setSubmitError(
          payload?.error ||
            'We could not submit your appointment request right now. Please try again.',
        );
        return;
      }

      onSuccess({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        treatmentType: formData.treatmentType,
        preferredDate: formData.preferredDate,
        notes: formData.notes.trim(),
        referenceId: payload.referenceId || 'DC-CONFIRMED',
        submittedAt: payload.submittedAt || new Date().toISOString(),
      });
    } catch {
      setSubmitError(
        'Network error while sending your request. Your form details are preserved—please check your connection and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white/78 backdrop-blur-md border border-[#CFE3F6]/90 rounded-xl sm:rounded-2xl shadow-[0_18px_48px_-22px_rgba(16,45,85,0.16)] p-4 sm:p-8 lg:p-10 space-y-3.5 sm:space-y-6"
    >
      <div>
        <p className="text-[11px] sm:text-sm text-[#526174] leading-snug sm:leading-normal">
          Share your contact details and treatment preference, and our clinic team will follow up to confirm your visit.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs sm:text-sm"
        >
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{submitError}</p>
        </div>
      )}

      <div className="space-y-3 sm:space-y-5">
        <div>
          <label
            htmlFor="patient-name"
            className="block text-xs sm:text-sm font-medium text-[#102D55] mb-1 sm:mb-1.5"
          >
            Full name <span className="text-[#347BC2]" aria-hidden="true">*</span>
          </label>
          <input
            id="patient-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(event) => updateField('name', event.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'patient-name-error' : undefined}
            className={`w-full min-h-[38px] sm:min-h-[46px] px-3 py-1.5 sm:px-4 sm:py-2.5 text-xs sm:text-sm text-[#102D55] placeholder:text-[11px] sm:placeholder:text-sm placeholder:text-[#526174]/60 bg-[#F7FAFE]/60 rounded-lg sm:rounded-xl border transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#347BC2]/20 focus:border-[#347BC2] ${
              fieldErrors.name ? 'border-red-500 bg-white' : 'border-[#D4E3F5] hover:border-[#8DB9E8]'
            }`}
          />
          {fieldErrors.name && (
            <p
              id="patient-name-error"
              className="mt-1 sm:mt-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-red-700"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{fieldErrors.name}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
          <div>
            <label
              htmlFor="patient-email"
              className="block text-xs sm:text-sm font-medium text-[#102D55] mb-1 sm:mb-1.5"
            >
              Email address <span className="text-[#347BC2]" aria-hidden="true">*</span>
            </label>
            <input
              id="patient-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              placeholder="name@example.com"
              value={formData.email}
              onChange={(event) => updateField('email', event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'patient-email-error' : undefined}
              className={`w-full min-h-[38px] sm:min-h-[46px] px-3 py-1.5 sm:px-4 sm:py-2.5 text-xs sm:text-sm text-[#102D55] placeholder:text-[11px] sm:placeholder:text-sm placeholder:text-[#526174]/60 bg-[#F7FAFE]/60 rounded-lg sm:rounded-xl border transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#347BC2]/20 focus:border-[#347BC2] ${
                fieldErrors.email ? 'border-red-500 bg-white' : 'border-[#D4E3F5] hover:border-[#8DB9E8]'
              }`}
            />
            {fieldErrors.email && (
              <p
                id="patient-email-error"
                className="mt-1 sm:mt-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.email}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="patient-phone"
              className="block text-xs sm:text-sm font-medium text-[#102D55] mb-1 sm:mb-1.5"
            >
              Phone number <span className="text-[#347BC2]" aria-hidden="true">*</span>
            </label>
            <input
              id="patient-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? 'patient-phone-error' : undefined}
              className={`w-full min-h-[38px] sm:min-h-[46px] px-3 py-1.5 sm:px-4 sm:py-2.5 text-xs sm:text-sm text-[#102D55] placeholder:text-[11px] sm:placeholder:text-sm placeholder:text-[#526174]/60 bg-[#F7FAFE]/60 rounded-lg sm:rounded-xl border transition-colors tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#347BC2]/20 focus:border-[#347BC2] ${
                fieldErrors.phone ? 'border-red-500 bg-white' : 'border-[#D4E3F5] hover:border-[#8DB9E8]'
              }`}
            />
            {fieldErrors.phone && (
              <p
                id="patient-phone-error"
                className="mt-1 sm:mt-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.phone}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
          <div>
            <label
              htmlFor="treatment-type"
              className="block text-xs sm:text-sm font-medium text-[#102D55] mb-1 sm:mb-1.5"
            >
              Selected treatment <span className="text-[#347BC2]" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <select
                id="treatment-type"
                name="treatmentType"
                required
                value={formData.treatmentType}
                onChange={(event) => updateField('treatmentType', event.target.value)}
                aria-invalid={Boolean(fieldErrors.treatmentType)}
                aria-describedby={
                  fieldErrors.treatmentType ? 'treatment-type-error' : undefined
                }
                className={`w-full min-h-[38px] sm:min-h-[46px] appearance-none pl-3 pr-9 py-1.5 sm:pl-4 sm:pr-10 sm:py-2.5 text-xs sm:text-sm text-[#102D55] bg-[#F7FAFE]/60 rounded-lg sm:rounded-xl border transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#347BC2]/20 focus:border-[#347BC2] ${
                  fieldErrors.treatmentType
                    ? 'border-red-500 bg-white'
                    : 'border-[#D4E3F5] hover:border-[#8DB9E8]'
                }`}
              >
                {FORM_TREATMENT_CHOICES.map((choice) => (
                  <option key={choice} value={choice}>
                    {choice}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#526174] pointer-events-none absolute right-3 sm:right-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
            {fieldErrors.treatmentType && (
              <p
                id="treatment-type-error"
                className="mt-1 sm:mt-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-red-700"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.treatmentType}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="preferred-date"
              className="block text-xs sm:text-sm font-medium text-[#102D55] mb-1 sm:mb-1.5"
            >
              Preferred appointment date{' '}
              <span className="text-[#526174]/75 font-normal">(optional)</span>
            </label>
            <input
              id="preferred-date"
              name="preferredDate"
              type="date"
              min={todayIso}
              value={formData.preferredDate}
              onChange={(event) => updateField('preferredDate', event.target.value)}
              className="w-full min-h-[38px] sm:min-h-[46px] px-3 py-1.5 sm:px-4 sm:py-2.5 text-xs sm:text-sm text-[#102D55] bg-[#F7FAFE]/60 rounded-lg sm:rounded-xl border border-[#D4E3F5] hover:border-[#8DB9E8] transition-colors tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#347BC2]/20 focus:border-[#347BC2]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="patient-notes"
            className="block text-xs sm:text-sm font-medium text-[#102D55] mb-1 sm:mb-1.5"
          >
            Additional information{' '}
            <span className="text-[#526174]/75 font-normal">(optional)</span>
          </label>
          <textarea
            id="patient-notes"
            name="notes"
            rows={2}
            maxLength={1000}
            placeholder="Share any symptoms, preferred time of day, or questions for the dentist."
            value={formData.notes}
            onChange={(event) => updateField('notes', event.target.value)}
            className="w-full sm:min-h-[88px] px-3 py-2 sm:px-4 sm:py-3 text-xs sm:text-sm text-[#102D55] placeholder:text-[11px] sm:placeholder:text-sm placeholder:text-[#526174]/60 bg-[#F7FAFE]/60 rounded-lg sm:rounded-xl border border-[#D4E3F5] hover:border-[#8DB9E8] transition-colors resize-y focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#347BC2]/20 focus:border-[#347BC2]"
          />
        </div>
      </div>

      <div className="pt-2.5 sm:pt-3 flex justify-end border-t border-[#E5F1FF]">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] sm:px-6 sm:py-3.5 sm:min-h-[48px] text-xs sm:text-sm font-semibold text-white bg-[#347BC2] hover:bg-[#2664A3] active:bg-[#1E5287] disabled:bg-[#347BC2]/60 disabled:cursor-not-allowed rounded-lg sm:rounded-xl shadow-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#347BC2]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Submitting...</span>
            </>
          ) : (
            <span>Submit</span>
          )}
        </button>
      </div>
    </form>
  );
}
