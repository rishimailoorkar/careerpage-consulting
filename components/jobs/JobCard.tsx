import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bank,
  ChartLineUp,
  Factory,
  ForkKnife,
  type Icon,
  Laptop,
  MapPin,
  ArrowUpRight,
  Copy,
  ShoppingBag,
} from '@phosphor-icons/react';
import type { DepartmentVertical, JobListing } from '@/types/job';

interface JobCardProps {
  job: JobListing;
  selected: boolean;
  onSelect: () => void;
}

export const DEPARTMENT_ICONS: Record<DepartmentVertical, Icon> = {
  'BFSI & Fintech': Bank,
  'Engineering & Manufacturing': Factory,
  'KPO & Data Analytics': ChartLineUp,
  'Technology & Consulting': Laptop,
  Hospitality: ForkKnife,
  'Retail & FMCG': ShoppingBag,
};

function formatPostedDate(isoDate: string, fallback: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function JobCard({ job, selected, onSelect }: JobCardProps) {
  return (
    <button
      className={selected ? 'job selected' : 'job'}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="job-title block">{job.title}</span>
      <span className="sector block">{job.department}</span>
      <span className="job-meta">
        <span>{job.location}</span>
        {job.location !== job.workMode && <span>{job.workMode}</span>}
        <span>{job.experienceYears}</span>
        {job.salaryLabel && <span className="salary">{job.salaryLabel}</span>}
      </span>
      <span className="job-arrow" aria-hidden="true">
        ›
      </span>
    </button>
  );
}

export function JobPreview({
  job,
  actions,
  children,
}: {
  job: JobListing;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const [copy, setCopy] = useState('Copy title');
  const Icon = DEPARTMENT_ICONS[job.department];
  const path = '/jobs/' + job.slug;
  return (
    <article className="detail" aria-label="Selected job" tabIndex={0}>
      <div className="detail-top">
        <div className="detail-icon">
          <Icon size={24} aria-hidden="true" />
        </div>
        <span className="posted">Posted {formatPostedDate(job.postedDateIso, job.postedAgo)}</span>
      </div>
      <div className="category">{job.department}</div>
      <h2>
        <Link to={path} className="hover:underline">
          {job.title}
        </Link>
      </h2>
      <div className="location">
        <MapPin aria-hidden="true" />
        {job.location} · {job.jobType}
      </div>
      <div className="facts">
        <div className="fact">
          <small>Experience</small>
          <b>{job.experienceYears}</b>
        </div>
        <div className="fact">
          <small>Work mode</small>
          <b>{job.workMode}</b>
        </div>
        {job.salaryLabel && (
          <div className="fact">
            <small>Compensation</small>
            <b>{job.salaryLabel}</b>
          </div>
        )}
      </div>
      <div className="overview">
        <h3>About the role</h3>
        <p>{job.summary}</p>
      </div>
      <div className="skill-section">
        <h3>Required skills</h3>
        <div className="tags">
          {job.skills.map((skill) => (
            <span className="tag" key={skill}>
              {skill}
            </span>
          ))}
        </div>
      </div>
      {!actions && (
        <div className="action-row">
          <Link className="apply" to={path + '/apply'}>
            Apply for this role <ArrowUpRight size={17} />
          </Link>
          <button
            className="copy"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(job.title);
                setCopy('Copied');
              } catch {
                setCopy('Copy failed');
              }
            }}
          >
            <Copy aria-hidden="true" />
            <span aria-live="polite">{copy}</span>
          </button>
        </div>
      )}
      <div className="mt-6 text-sm leading-relaxed">
        {(
          [
            ['Responsibilities', job.responsibilities],
            ['Requirements', job.requirements],
            ['Benefits', job.benefits],
          ] as const
        ).map(
          ([title, items]) =>
            items.length > 0 && (
              <details key={title} className="border-t border-slate-200">
                <summary className="cursor-pointer py-3 font-medium">{title}</summary>
                <ul className="list-disc space-y-2 pb-4 pl-5 text-slate-600">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            ),
        )}
        <p className="mt-4 text-slate-600">
          {job.openings} {job.openings === 1 ? 'position' : 'positions'} · {job.id}
        </p>
        <Link className="inline-block py-3 text-blue-700 hover:underline" to={path}>
          View full job details →
        </Link>
      </div>
      {children}
      {actions}
    </article>
  );
}
