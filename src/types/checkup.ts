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
  image: string;
  imageAlt: string;
  imageClassName: string;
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
    image: '/src/assets/images/treatment_routine_checkup_1797313738494.jpg',
    imageAlt:
      'Clean stainless dental mirror on a folded pale blue cloth beside a ceramic rinse cup',
    imageClassName: 'object-[50%_78%] scale-[1.22] group-hover:scale-[1.28]',
  },
  {
    id: 'teeth-whitening',
    label: 'Teeth Whitening & Polish',
    summary:
      'In-clinic brightening and surface polishing designed for a fresh, natural smile.',
    icon: 'whitening',
    image: '/src/assets/images/treatment_whitening_smile_1797314133422.jpg',
    imageAlt:
      'Close-up of a warm, naturally bright healthy smile in soft daylight',
    imageClassName: 'object-[50%_54%] scale-[1.20] group-hover:scale-[1.26]',
  },
  {
    id: 'cavity-restorative',
    label: 'Cavity Filling & Restorative Care',
    summary:
      'Natural-looking tooth-colored fillings to repair decay and restore comfort.',
    icon: 'restorative',
    image: '/src/assets/images/treatment_restorative_care_1797313740970.jpg',
    imageAlt:
      'Close-up of a natural tooth shade guide beside a clean porcelain tooth model',
    imageClassName: 'object-[52%_60%] scale-[1.16] group-hover:scale-[1.22]',
  },
  {
    id: 'orthodontic-aligners',
    label: 'Orthodontic & Aligner Consultation',
    summary:
      'Personalized alignment assessment to discuss braces or clear aligner options.',
    icon: 'aligners',
    image: '/src/assets/images/treatment_clear_aligners_1797313740625.jpg',
    imageAlt:
      'Close-up of a crystal-clear orthodontic aligner resting inside a frosted white and sky-blue case',
    imageClassName: 'object-[50%_55%] scale-[1.18] group-hover:scale-[1.24]',
  },
  {
    id: 'root-canal-crown',
    label: 'Root Canal or Crown Care',
    summary:
      'Focused treatment and protective crowns to preserve damaged or sensitive teeth.',
    icon: 'crown',
    image: '/src/assets/images/treatment_crown_care_1797313741402.jpg',
    imageAlt:
      'Close-up of a protective ceramic crown illustration and white tooth model on a consultation desk',
    imageClassName: 'object-[50%_68%] scale-[1.22] group-hover:scale-[1.28]',
  },
  {
    id: 'emergency-visit',
    label: 'Emergency Toothache Assessment',
    summary:
      'Prompt evaluation for sudden tooth pain, swelling, or chipped teeth.',
    icon: 'emergency',
    image: '/src/assets/images/bento_clinical_care_1797312126046.jpg',
    imageAlt:
      'Dr. Aanya Mehta reassuring a relaxed patient during an attentive dental assessment',
    imageClassName: 'object-[52%_30%] scale-[1.08] group-hover:scale-[1.14]',
  },
];

export const FORM_TREATMENT_CHOICES: string[] = [
  ...TREATMENT_OPTIONS.map((item) => item.label),
  'Other Dental Inquiry',
];
