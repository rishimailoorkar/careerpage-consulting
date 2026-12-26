import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, Share2, Columns2, ArrowUpRight } from 'lucide-react';
import { filtersFromSearchParams, toSearchParams } from './FindJobs';
import JobFiltersBar from '@/components/jobs/JobFiltersBar';
import { JobPreview } from '@/components/jobs/JobCard';
import { Comparison, RoleRow, Sheet, ShareRole, useJobIds } from '@/components/jobs/AdvancedTools';
import ApplyForm from '@/components/jobs/ApplyForm';
import FloatingDotsCta from '@/components/ui/floating-dots-cta';
import {
  EMPTY_FILTERS,
  fetchJobs,
  filterJobs,
  getAllAvailableSkills,
  getDepartmentCounts,
} from '@/services/jobsApi';
import type { JobListing, JobFilters } from '@/types/job';

const tabs = ['All Jobs', 'Saved', 'Recently Viewed'] as const;
type Tab = (typeof tabs)[number];
type Panel = 'share' | 'compare' | 'apply' | null;

export default function AdvancedJobs() {
  const [params, setParams] = useSearchParams();
  const filters = filtersFromSearchParams(params);
  const sort = params.get('sort') || 'recommended';
  const salary = params.get('salary') || '';
  const days = params.get('days') || '';
  const [tab, setTab] = useState<Tab>('All Jobs');
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, retry] = useState(0);
  const [selection, select] = useState('');
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(max-width:800px)');
    const onResize = () => {
      if (!mq.matches) setMobile(false);
    };
    mq.addEventListener('change', onResize);
    return () => mq.removeEventListener('change', onResize);
  }, []);
  const [panel, setPanel] = useState<Panel>(null);
  const list = useRef<HTMLDivElement>(null);
  const saved = useJobIds('saved'),
    recent = useJobIds('recent'),
    applied = useJobIds('demo-submitted');
  const [compare, setCompare] = useState<string[]>([]);
  const [copied, setCopied] = useState('');
  useEffect(() => {
    const old = document.title;
    document.title = 'Find Jobs · Advanced Version | CareerPage';
    let live = true;
    setStatus('loading');
    fetchJobs(EMPTY_FILTERS)
      .then((data) => {
        if (live) {
          setJobs(data);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (live) setStatus('error');
      });
    return () => {
      live = false;
      document.title = old;
    };
  }, [attempt]);
  const [min, max] = salary.split('-').map(Number);
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - Number(days) + 1);
  const matches = filterJobs(jobs, filters).filter(
    (j) =>
      (!salary || (j.salaryMaxLpa >= min && j.salaryMinLpa < max)) &&
      (!days ||
        (new Date(j.postedDateIso + 'T00:00:00') >= cutoff &&
          new Date(j.postedDateIso + 'T00:00:00') <= new Date())),
  );
  const groups = {
    'All Jobs': matches,
    Saved: matches.filter((j) => saved.ids.includes(j.id)),
    'Recently Viewed': matches
      .filter((j) => recent.ids.includes(j.id))
      .sort((a, b) => recent.ids.indexOf(a.id) - recent.ids.indexOf(b.id)),
  };
  const rows = groups[tab];
  if (sort === 'newest') rows.sort((a, b) => b.postedDateIso.localeCompare(a.postedDateIso));
  if (sort === 'title') rows.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'salary') rows.sort((a, b) => b.salaryMaxLpa - a.salaryMaxLpa);
  const current = jobs.find((j) => j.id === selection) || rows[0];
  const compared = jobs.filter((j) => compare.includes(j.id));
  function resetList() {
    select('');
    list.current?.scrollTo(0, 0);
  }
  function update(next: JobFilters, order = sort, band = salary, age = days) {
    const query = toSearchParams(next);
    if (order !== 'recommended') query.set('sort', order);
    if (band) query.set('salary', band);
    if (age) query.set('days', age);
    setParams(query, { replace: true });
    resetList();
  }
  function reset() {
    update(EMPTY_FILTERS, 'recommended', '', '');
    setTab('All Jobs');
  }
  function open(job: JobListing) {
    setPanel(null);
    select(job.id);
    recent.track(job.id);
    setMobile(matchMedia('(max-width:800px)').matches);
    if (!rows.includes(job)) {
      reset();
      select(job.id);
    }
  }
  function toggleCompare(id: string) {
    setCompare((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : prev.length < 3 ? [...prev, id] : prev,
    );
    if (panel === 'compare' && compare.length <= 2) setPanel(null);
  }
  function save(id: string) {
    saved.toggle(id);
    if (tab === 'Saved' && selection === id) {
      select('');
      setMobile(false);
    }
  }
  function preview(job: JobListing) {
    const similar = jobs
      .filter(
        (j) =>
          j.id !== job.id &&
          (j.department === job.department || j.skills.some((skill) => job.skills.includes(skill))),
      )
      .sort(
        (a, b) => Number(b.department === job.department) - Number(a.department === job.department),
      )
      .slice(0, 3);
    const marked = saved.ids.includes(job.id);
    return (
      <JobPreview
        key={job.id}
        job={job}
        actions={
          <div className="adv-actions">
            {applied.ids.includes(job.id) ? (
              <span className="font-medium text-blue-700">Demo submitted</span>
            ) : (
              <FloatingDotsCta
                label="Apply for this role"
                onClick={() => {
                  recent.track(job.id);
                  setPanel('apply');
                }}
              />
            )}
            <button
              aria-pressed={marked}
              aria-label={marked ? 'Unsave role' : 'Save role'}
              onClick={() => save(job.id)}
            >
              <Bookmark size={18} fill={marked ? 'currentColor' : 'none'} />
            </button>
            <button onClick={() => setPanel('share')}>
              <Share2 size={17} />
              Share
            </button>
          </div>
        }
      >
        <button
          className="text-sm text-blue-700 py-3"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(job.title);
              setCopied(job.id);
            } catch {
              setCopied('failed');
            }
          }}
        >
          {copied === job.id ? 'Copied' : copied === 'failed' ? 'Copy failed' : 'Copy title'}
        </button>
        {similar.length > 0 && (
          <section className="mt-5">
            <h3 className="font-medium mb-3">Similar opportunities</h3>
            {similar.map((role) => (
              <button key={role.id} className="adv-similar" onClick={() => open(role)}>
                {role.title}
                <ArrowUpRight size={17} />
              </button>
            ))}
          </section>
        )}
      </JobPreview>
    );
  }
  const extras = (
    <>
      <label>
        Salary range (₹ LPA)
        <select value={salary} onChange={(e) => update(filters, sort, e.target.value)}>
          <option value="">Any salary</option>
          {['0-10', '10-20', '20-30', '30-50', '50-10000'].map((s) => (
            <option key={s} value={s}>
              {s === '50-10000' ? '50+' : s.replace('-', ' – ')}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date posted
        <select value={days} onChange={(e) => update(filters, sort, salary, e.target.value)}>
          <option value="">Any time</option>
          {[1, 3, 7, 14, 30].map((n) => (
            <option key={n} value={n}>
              {n === 1 ? 'Today' : 'Past ' + n + ' days'}
            </option>
          ))}
        </select>
      </label>
    </>
  );
  return (
    <main className="job-browser advanced">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <header className="hero">
          <p className="adv-label">Advanced version</p>
          <h1>
            Find your <span>next career move.</span>
          </h1>
        </header>
        <div className="adv-box">
          <JobFiltersBar
            filters={filters}
            sorted={sort !== 'recommended'}
            onChange={(next) => update(next)}
            onReset={reset}
            departmentCounts={getDepartmentCounts(jobs)}
            availableSkills={getAllAvailableSkills(jobs)}
            extraCount={Number(!!salary) + Number(!!days)}
            extraFilters={extras}
          />
          <div className="adv-toolbar">
            <div className="adv-tabs" role="group" aria-label="Job collections">
              {tabs.map((t) => (
                <button
                  key={t}
                  aria-pressed={tab === t}
                  onClick={() => {
                    setTab(t);
                    resetList();
                  }}
                >
                  {t} <span>{groups[t].length}</span>
                </button>
              ))}
            </div>
            <div className="adv-controls">
              {compare.length > 0 && <button onClick={() => setCompare([])}>Clear</button>}
              <button
                className="compare-btn"
                disabled={compare.length < 2}
                onClick={() => setPanel('compare')}
              >
                <Columns2 size={16} />
                Compare ({compare.length}/3)
              </button>
            </div>
          </div>
          <div className="adv-grid">
            <div className="adv-left">
              <div className="adv-sort">
                <span id="jobs-count" role="status" tabIndex={-1}>
                  {status === 'loading'
                    ? 'Loading…'
                    : rows.length + ' ' + (rows.length === 1 ? 'opening' : 'openings')}
                </span>
                <label className="sort">
                  Sort by
                  <select value={sort} onChange={(e) => update(filters, e.target.value)}>
                    <option value="recommended">
                      {tab === 'Recently Viewed' ? 'Last viewed' : 'Recommended'}
                    </option>
                    <option value="newest">Newest</option>
                    <option value="salary">Highest salary</option>
                    <option value="title">Job title A–Z</option>
                  </select>
                </label>
              </div>
              <div className="adv-list" ref={list}>
                {status === 'loading' ? (
                  [1, 2, 3].map((i) => <div key={i} className="adv-skeleton" />)
                ) : status === 'error' ? (
                  <p role="alert">
                    Couldn’t load openings.{' '}
                    <button className="underline" onClick={() => retry((n) => n + 1)}>
                      Retry
                    </button>
                  </p>
                ) : rows.length === 0 ? (
                  <div className="p-4 text-sm text-slate-600">
                    {tab === 'Saved' && !saved.ids.length
                      ? 'Bookmark a role to save it here.'
                      : tab === 'Recently Viewed' && !recent.ids.length
                        ? 'Open a role to see it here.'
                        : 'No matching openings.'}
                    <button className="block text-blue-700 py-4" onClick={reset}>
                      Show all jobs
                    </button>
                  </div>
                ) : (
                  rows.map((j) => (
                    <RoleRow
                      key={j.id}
                      job={j}
                      active={j === current}
                      applied={applied.ids.includes(j.id)}
                      saved={saved.ids.includes(j.id)}
                      compared={compare.includes(j.id)}
                      disabled={compare.length >= 3 && !compare.includes(j.id)}
                      onSave={() => save(j.id)}
                      onCompare={() => toggleCompare(j.id)}
                      onSelect={() => open(j)}
                    />
                  ))
                )}
              </div>
            </div>
            <div className="adv-right">
              {current ? (
                preview(current)
              ) : status === 'loading' ? (
                <div className="adv-skeleton" />
              ) : (
                <p className="text-slate-500 text-sm p-8">Select a job to see its details.</p>
              )}
            </div>
          </div>
        </div>
        <p className="adv-note">
          Preview only. Saved jobs, recent views and simulated submissions stay in this browser.
        </p>
      </div>
      {mobile && current && (
        <Sheet key={current.id} full title="Job details" close={() => setMobile(false)}>
          {preview(current)}
        </Sheet>
      )}
      {panel === 'compare' && (
        <Sheet title="Compare jobs" close={() => setPanel(null)}>
          <Comparison jobs={compared} remove={toggleCompare} open={open} />
        </Sheet>
      )}
      {panel === 'share' && current && (
        <Sheet title="Share job" close={() => setPanel(null)}>
          <ShareRole job={current} />
        </Sheet>
      )}
      {panel === 'apply' && current && (
        <Sheet title={current.title} close={() => setPanel(null)}>
          <p className="text-sm text-blue-800 bg-blue-50 p-4 my-3 rounded-lg">
            Demo only. Use sample details and a test file. Nothing is sent to a recruiter.
          </p>
          <ApplyForm
            job={current}
            onDone={() => {
              setPanel(null);
              setMobile(false);
            }}
            onPreviewSubmit={() => {
              applied.track(current.id);
              document.querySelector('.advanced .adv-sheet')?.scrollTo(0, 0);
            }}
          />
        </Sheet>
      )}
    </main>
  );
}
