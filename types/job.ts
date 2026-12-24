export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export type JobType = 'Full-time' | 'Contract' | 'Internship';

export type ExperienceLevel = '0-2 yrs' | '3-5 yrs' | '6-10 yrs' | '10+ yrs';

export type DepartmentVertical =
  | 'BFSI & Fintech'
  | 'Engineering & Manufacturing'
  | 'KPO & Data Analytics'
  | 'Technology & Consulting'
  | 'Hospitality'
  | 'Retail & FMCG';

export interface JobListing {
  id: string;
  slug: string;
  title: string;
  department: DepartmentVertical;
  location: string;
  workMode: WorkMode;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  experienceYears: string;
  salaryMinLpa: number;
  salaryMaxLpa: number;
  salaryLabel: string;
  skills: string[];
  postedAgo: string;
  postedDateIso: string;
  validThroughIso: string;
  openings: number;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

export interface JobFilters {
  query: string;
  location: string;
  department: DepartmentVertical | '';
  workMode: WorkMode | '';
  jobType: JobType | '';
  experienceLevel: ExperienceLevel | '';
  skills: string[];
}

export interface JobApplicationInput {
  jobId: string;
  jobTitle: string;
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  highestQualification: string;
  totalExperience: string;
  currentCompany: string;
  expectedCtcAnnual: string;
  noticePeriod: string;
  resumeFile: File | null;
}

export interface JobApplicationResult {
  referenceId: string;
  submittedAtIso: string;
  applicantName: string;
  jobTitle: string;
  resumeFileName: string;
}
