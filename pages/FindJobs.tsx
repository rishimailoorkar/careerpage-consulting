import { useEffect, useRef, useMemo, useState } from 'react';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import JobCard, { JobPreview } from '@/components/jobs/JobCard';
import JobFiltersBar from '@/components/jobs/JobFiltersBar';

import {
  EMPTY_FILTERS,
  fetchJobs,
  filterJobs,
  getAllAvailableSkills,
  getDepartmentCounts,
} from '@/services/jobsApi';
import type {
  DepartmentVertical,
  ExperienceLevel,
  JobFilters,
  JobListing,
  JobType,
  WorkMode,
} from '@/types/job';

const PAGE_BATCH_SIZE = 8;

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

export default function FindJobs() {
  const [params, setParams] = useSearchParams();
  const { state, search } = useLocation();
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, retry] = useState(0);
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);
  const [selection, select] = useState('');
  const sort = params.get('sort') || 'recommended';
  const filters = useMemo(() => filtersFromSearchParams(params), [params]);

  useEffect(() => {
    document.title = 'Find Jobs | Careerpage Consulting';
    let active = true;
    setStatus('loading');
    fetchJobs(EMPTY_FILTERS)
      .then((rows) => {
        if (active) {
          setJobs(rows);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const counts = useMemo(() => getDepartmentCounts(jobs), [jobs]);
  const skills = useMemo(() => getAllAvailableSkills(jobs), [jobs]);
  const results = useMemo(() => {
    const rows = filterJobs(jobs, filters);
    if (sort === 'newest') rows.sort((a, b) => b.postedDateIso.localeCompare(a.postedDateIso));
    if (sort === 'title') rows.sort((a, b) => a.title.localeCompare(b.title));
    return rows;
  }, [jobs, filters, sort]);

  const visible = results.slice(0, visibleCount);
  const selected = visible.find((job) => job.id === selection) ?? visible[0];
  const mobileJob = results.find((job) => job.id === state?.mobileJob);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    if (mobileJob) {
      modal.showModal();
      modal.scrollTop = 0;
    } else modal.close();
  }, [mobileJob]);

  function update(next: JobFilters, order = sort) {
    const query = toSearchParams(next);
    if (order !== 'recommended') query.set('sort', order);
    setVisibleCount(PAGE_BATCH_SIZE);
    select('');
    setParams(query, { replace: true });
  }
  const reset = () => update(EMPTY_FILTERS, 'recommended');

  return (
    <main className="job-browser mx-auto max-w-7xl px-5 pb-20 sm:px-6">
      <header className="hero">
        <h1>
          Find your <span>next career move.</span>
        </h1>
        <p>Explore opportunities that align with your experience, skills and ambitions.</p>
      </header>
      <JobFiltersBar
        filters={filters}
        departmentCounts={counts}
        availableSkills={skills}
        sorted={sort !== 'recommended'}
        onChange={update}
        onReset={reset}
      />
      <div className="results-bar">
        <div id="jobs-count" tabIndex={-1} className="results-count scroll-mt-6" role="status">
          {status === 'loading' ? (
            'Loading openings…'
          ) : status === 'error' ? (
            'Openings unavailable'
          ) : (
            <>
              Showing <strong>{results.length}</strong>{' '}
              {results.length === 1 ? 'opening' : 'openings'}
            </>
          )}
        </div>
        <label className="sort">
          Sort by
          <select value={sort} onChange={(e) => update(filters, e.target.value)}>
            <option value="recommended">Recommended</option>
            <option value="newest">Newest</option>
            <option value="title">Job title A–Z</option>
          </select>
        </label>
      </div>
      {status === 'error' && (
        <div className="empty" role="alert">
          Couldn’t load openings.{' '}
          <button className="underline" onClick={() => retry((n) => n + 1)}>
            Try again
          </button>
        </div>
      )}
      {status === 'ready' &&
        (!selected ? (
          <div className="empty">
            No matching openings.{' '}
            <button className="underline" onClick={reset}>
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="workspace">
            <div className="list" role="group" aria-label="Job openings">
              {visible.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  selected={job.id === selected.id}
                  onSelect={() => {
                    select(job.id);
                    if (window.matchMedia('(max-width: 800px)').matches) {
                      navigate({ search }, { state: { mobileJob: job.id } });
                    }
                  }}
                />
              ))}
              {visibleCount < results.length && (
                <button
                  className="my-4 w-full py-3 text-sm font-medium text-blue-700 hover:underline"
                  onClick={() => setVisibleCount((n) => n + PAGE_BATCH_SIZE)}
                >
                  Show more roles ({results.length - visibleCount} remaining)
                </button>
              )}
            </div>
            <div className="detail-wrap">
              <span role="status" className="sr-only">
                Selected {selected.title}
              </span>
              <JobPreview key={selected.id} job={selected} />
            </div>
          </div>
        ))}
      <dialog
        ref={dialog}
        aria-label="Job details"
        onCancel={(event) => {
          event.preventDefault();
          navigate(-1);
        }}
      >
        <button
          className="flex min-h-12 items-center gap-2 text-sm font-medium text-blue-700"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft /> Back to Jobs
        </button>
        {mobileJob && <JobPreview job={mobileJob} />}
      </dialog>
    </main>
  );
}
