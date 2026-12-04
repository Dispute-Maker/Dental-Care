export type TreatmentIconKey =
  | 'checkup'
  | 'whitening'
  | 'restorative'
  | 'aligners'
  | 'crown'
  | 'emergency';

export interface TreatmentOption {
  id: string;
  label: string;
  summary: string;
  icon: TreatmentIconKey;
}

export interface CheckupFormData {
  name: string;
  email: string;
  phone: string;
  treatmentType: string;
  preferredDate: string;
  notes: string;
}

export interface SubmittedCheckupRecord extends CheckupFormData {
  referenceId: string;
  submittedAt: string;
}

export const TREATMENT_OPTIONS: TreatmentOption[] = [
  {
    id: 'routine-checkup',
    label: 'Routine Checkup & Cleaning',
    summary:
      'Regular oral exams and gentle cleaning to keep your teeth and gums healthy.',
    icon: 'checkup',
  },
  {
    id: 'teeth-whitening',
    label: 'Teeth Whitening & Polish',
    summary:
      'In-clinic brightening and surface polishing designed for a fresh, natural smile.',
    icon: 'whitening',
  },
  {
    id: 'cavity-restorative',
    label: 'Cavity Filling & Restorative Care',
    summary:
      'Natural-looking tooth-colored fillings to repair decay and restore comfort.',
    icon: 'restorative',
  },
  {
    id: 'orthodontic-aligners',
    label: 'Orthodontic & Aligner Consultation',
    summary:
      'Personalized alignment assessment to discuss braces or clear aligner options.',
    icon: 'aligners',
  },
  {
    id: 'root-canal-crown',
    label: 'Root Canal or Crown Care',
    summary:
      'Focused treatment and protective crowns to preserve damaged or sensitive teeth.',
    icon: 'crown',
  },
  {
    id: 'emergency-visit',
    label: 'Emergency Toothache Assessment',
    summary:
      'Prompt evaluation for sudden tooth pain, swelling, or chipped teeth.',
    icon: 'emergency',
  },
];

export const FORM_TREATMENT_CHOICES: string[] = [
  ...TREATMENT_OPTIONS.map((item) => item.label),
  'Other Dental Inquiry',
];
