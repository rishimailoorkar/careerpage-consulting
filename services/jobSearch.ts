import type { DepartmentVertical, ExperienceLevel, JobFilters, JobType, WorkMode } from '@/types/job';

export function filtersFromSearchParams(params: URLSearchParams): JobFilters {
  const skillsRaw = params.get('skills');
  return {
    query: params.get('q') ?? '',
    location: params.get('location') ?? '',
    department: (params.get('department') as DepartmentVertical | null) ?? '',
    workMode: (params.get('mode') as WorkMode | null) ?? '',
    jobType: (params.get('type') as JobType | null) ?? '',
    experienceLevel: (params.get('exp') as ExperienceLevel | null) ?? '',
    skills: skillsRaw ? skillsRaw.split(',').filter(Boolean) : [],
  };
}

export function toSearchParams(filters: JobFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query);
  if (filters.location.trim()) params.set('location', filters.location);
  if (filters.department) params.set('department', filters.department);
  if (filters.workMode) params.set('mode', filters.workMode);
  if (filters.jobType) params.set('type', filters.jobType);
  if (filters.experienceLevel) params.set('exp', filters.experienceLevel);
  if (filters.skills.length > 0) params.set('skills', filters.skills.join(','));
  return params;
}
