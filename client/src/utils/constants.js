export const JOB_CATEGORIES = [
  'Full-Stack Development',
  'Frontend Engineering',
  'Backend & APIs',
  'Mobile Development',
  'AI & Machine Learning',
  'DevOps & Cloud',
  'UI/UX & Product Design',
  'Data Engineering',
  'Cybersecurity',
  'QA & Testing',
];

export const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'senior', label: 'Senior' },
  { value: 'expert', label: 'Expert / Staff' },
];

export const AVAILABILITY_OPTIONS = [
  { value: 'available', label: 'Available Now' },
  { value: 'busy', label: 'Limited Availability' },
  { value: 'not_available', label: 'Not Available' },
];

export const STATUS_STYLES = {
  open: 'bg-[#D9F5E5] text-[#175B3A] border-[#B6E8CA]',
  closed: 'bg-[#F3F4F6] text-[#4B5563] border-[#E3E5E8]',
  filled: 'bg-[#CFE8FF] text-[#1D4E7A] border-[#B3D8FB]',
  pending: 'bg-[#FFE8D6] text-[#8A4618] border-[#F8D0B0]',
  under_review: 'bg-[#CFE8FF] text-[#1D4E7A] border-[#B3D8FB]',
  shortlisted: 'bg-[#E9E5FF] text-[#433399] border-[#D2C9FF]',
  accepted: 'bg-[#D9F5E5] text-[#175B3A] border-[#B6E8CA]',
  rejected: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
  withdrawn: 'bg-[#F3F4F6] text-[#4B5563] border-[#E3E5E8]',
  not_started: 'bg-[#F3F4F6] text-[#4B5563] border-[#E3E5E8]',
  in_progress: 'bg-[#CFE8FF] text-[#1D4E7A] border-[#B3D8FB]',
  submitted_for_review: 'bg-[#E9E5FF] text-[#433399] border-[#D2C9FF]',
  revision_requested: 'bg-[#FFE8D6] text-[#8A4618] border-[#F8D0B0]',
  completed: 'bg-[#D9F5E5] text-[#175B3A] border-[#B6E8CA]',
  cancelled: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
};

export function formatLabel(str) {
  if (!str) return '';
  return String(str)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
