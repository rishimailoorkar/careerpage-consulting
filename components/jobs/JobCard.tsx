import { Link } from 'react-router-dom';
import {
  Bank,
  ChartLineUp,
  Factory,
  ForkKnife,
  type Icon,
  Laptop,
  MapPin,
  ShoppingBag,
} from '@phosphor-icons/react';
import type { DepartmentVertical, JobListing } from '@/types/job';

interface JobCardProps {
  job: JobListing;
}

const DEPARTMENT_ICONS: Record<DepartmentVertical, Icon> = {
  'BFSI & Fintech': Bank,
  'Engineering & Manufacturing': Factory,
  'KPO & Data Analytics': ChartLineUp,
  'Technology & Consulting': Laptop,
  Hospitality: ForkKnife,
  'Retail & FMCG': ShoppingBag,
};

function formatCompactSalary(job: JobListing): string {
  if (job.jobType === 'Internship') {
    return '₹35k–45k/mo';
  }
  return `₹${job.salaryMinLpa}L–${job.salaryMaxLpa}L PA`;
}

function formatPostedDate(isoDate: string, fallback: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function JobCard({ job }: JobCardProps) {
  const DeptIcon = DEPARTMENT_ICONS[job.department];
  const visibleSkills = job.skills.slice(0, 3);

  return (
    <Link
      to={`/jobs/${job.slug}`}
      data-cursor-dot=""
      className="group flex h-full flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 text-left transition-all hover:border-blue-600 hover:shadow-md"
    >
      <div>
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-700 transition-colors group-hover:border-blue-700 group-hover:bg-blue-700 group-hover:text-white"
          >
            <DeptIcon size={20} weight="duotone" />
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight text-black">
              {job.title}
            </h3>
            <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-wide text-gray-500">
              {job.department}
            </p>
          </div>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-gray-700">
          <MapPin size={13} className="shrink-0 text-blue-700" aria-hidden="true" />
          <span className="truncate uppercase tracking-wide">
            {job.location}, India
          </span>
        </p>

        <div className="mt-3 grid grid-cols-3 items-center gap-1.5 text-xs font-semibold text-black">
          <span className="truncate">{job.experienceLevel}</span>
          <span className="truncate text-center">{job.workMode}</span>
          <span className="truncate text-right">{formatCompactSalary(job)}</span>
        </div>

        <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-gray-600">
          {job.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-700"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
        <span className="text-gray-500">
          {formatPostedDate(job.postedDateIso, job.postedAgo)}
        </span>
        <span className="font-medium text-blue-700 transition-colors group-hover:text-black">
          View Role
        </span>
      </div>
    </Link>
  );
}
