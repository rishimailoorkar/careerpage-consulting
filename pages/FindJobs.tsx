import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase } from '@phosphor-icons/react';
import JobCard from '@/components/jobs/JobCard';
import JobFiltersBar from '@/components/jobs/JobFiltersBar';
import { MOCK_JOBS } from '@/data/mockJobs';
import {
  EMPTY_FILTERS,
  filterJobs,
  getAllAvailableSkills,
  getDepartmentCounts,
} from '@/services/jobsApi';
import type {
  DepartmentVertical,
  ExperienceLevel,
  JobFilters,
  JobType,
  WorkMode,
} from '@/types/job';

const PAGE_BATCH_SIZE = 8;

function filtersFromSearchParams(params: URLSearchParams): JobFilters {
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

function toSearchParams(filters: JobFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.location.trim()) params.set('location', filters.location.trim());
  if (filters.department) params.set('department', filters.department);
  if (filters.workMode) params.set('mode', filters.workMode);
  if (filters.jobType) params.set('type', filters.jobType);
  if (filters.experienceLevel) params.set('exp', filters.experienceLevel);
  if (filters.skills.length > 0) params.set('skills', filters.skills.join(','));
  return params;
}

export default function FindJobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => filtersFromSearchParams(searchParams),
    [searchParams]
  );

  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);

  const departmentCounts = useMemo(() => getDepartmentCounts(MOCK_JOBS), []);
  const availableSkills = useMemo(() => getAllAvailableSkills(MOCK_JOBS), []);
  const filteredJobs = useMemo(
    () => filterJobs(MOCK_JOBS, filters),
    [filters]
  );

  useEffect(() => {
    document.title = 'Find Jobs | Careerpage Consulting';
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [filters]);

  const visibleJobs = filteredJobs.slice(0, visibleCount);

  function handleFiltersChange(next: JobFilters) {
    setSearchParams(toSearchParams(next), { replace: true });
  }

  function handleReset() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  return (
    <main className="max-w-7xl mx-auto px-6 pt-10 md:pt-14 pb-24">
      <div className="max-w-3xl mb-8">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-normal leading-[1.1] tracking-tight text-black">
          Find your <span className="job-gradient">next career move.</span>
        </h1>
      </div>

      <JobFiltersBar
        filters={filters}
        departmentCounts={departmentCounts}
        availableSkills={availableSkills}
        onChange={handleFiltersChange}
        onReset={handleReset}
      />

      <div className="mt-6 text-sm text-gray-600">
        <p>
          Showing <strong className="text-black">{filteredJobs.length}</strong>{' '}
          {filteredJobs.length === 1 ? 'opening' : 'openings'}
        </p>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-gray-200 bg-white p-12 text-center space-y-4">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-blue-700">
            <Briefcase size={22} />
          </span>
          <h2 className="text-xl font-semibold tracking-tight text-black">
            No matching openings right now
          </h2>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            Try clearing a skill filter or broadening your city/work mode selection.
          </p>
          <button
            type="button"
            onClick={() => handleFiltersChange(EMPTY_FILTERS)}
            className="rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {visibleCount < filteredJobs.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_BATCH_SIZE)}
                className="rounded-full border border-gray-300 bg-white px-7 py-3 text-sm font-medium text-black hover:border-black transition-colors"
              >
                Show more roles ({filteredJobs.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
