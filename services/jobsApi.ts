import { MOCK_JOBS } from '@/data/mockJobs';
import type {
  DepartmentVertical,
  JobApplicationInput,
  JobApplicationResult,
  JobFilters,
  JobListing,
} from '@/types/job';

export const EMPTY_FILTERS: JobFilters = {
  query: '',
  location: '',
  department: '',
  workMode: '',
  jobType: '',
  experienceLevel: '',
  skills: [],
};

export function filterJobs(
  jobs: readonly JobListing[],
  filters: JobFilters
): JobListing[] {
  const queryNorm = filters.query.trim().toLowerCase();
  const locationNorm = filters.location.trim().toLowerCase();

  return jobs.filter((job) => {
    if (filters.department && job.department !== filters.department) {
      return false;
    }
    if (filters.workMode && job.workMode !== filters.workMode) {
      return false;
    }
    if (filters.jobType && job.jobType !== filters.jobType) {
      return false;
    }
    if (
      filters.experienceLevel &&
      job.experienceLevel !== filters.experienceLevel
    ) {
      return false;
    }
    if (locationNorm) {
      const locMatch =
        job.location.toLowerCase().includes(locationNorm) ||
        (locationNorm === 'remote' && job.workMode === 'Remote');
      if (!locMatch) return false;
    }
    if (filters.skills.length > 0) {
      const jobSkillsLower = job.skills.map((skill) => skill.toLowerCase());
      const hasAllSkills = filters.skills.every((selectedSkill) =>
        jobSkillsLower.includes(selectedSkill.toLowerCase())
      );
      if (!hasAllSkills) return false;
    }
    if (queryNorm) {
      const haystack = [
        job.title,
        job.department,
        job.summary,
        ...job.skills,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(queryNorm)) return false;
    }
    return true;
  });
}

export function getDepartmentCounts(
  jobs: readonly JobListing[]
): Record<DepartmentVertical, number> {
  const counts: Record<DepartmentVertical, number> = {
    'BFSI & Fintech': 0,
    'Engineering & Manufacturing': 0,
    'KPO & Data Analytics': 0,
    'Technology & Consulting': 0,
    Hospitality: 0,
    'Retail & FMCG': 0,
  };
  for (const job of jobs) {
    counts[job.department] += 1;
  }
  return counts;
}

export function getAllAvailableSkills(jobs: readonly JobListing[]): string[] {
  const seen = new Set<string>();
  for (const job of jobs) {
    for (const skill of job.skills) {
      seen.add(skill);
    }
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}

/**
 * UI-only service adapter matching RecruitIntell ATS contracts:
 * - GET /jobs
 * - GET /jobs/{id}
 * - POST /applications (multipart/form-data)
 */
export async function fetchJobs(filters: JobFilters): Promise<JobListing[]> {
  return filterJobs(MOCK_JOBS, filters);
}

export async function fetchJobBySlug(slug: string): Promise<JobListing | null> {
  return MOCK_JOBS.find((job) => job.slug === slug) ?? null;
}

export async function submitApplication(
  payload: JobApplicationInput
): Promise<JobApplicationResult> {
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return {
    referenceId: `CPC-APP-${suffix}`,
    submittedAtIso: new Date().toISOString(),
    applicantName: payload.fullName.trim(),
    jobTitle: payload.jobTitle,
    resumeFileName: payload.resumeFile?.name ?? 'resume.pdf',
  };
}
