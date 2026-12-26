import { useState, useEffect, useRef, type ReactNode } from 'react';
import { Bookmark, Copy, X, ArrowLeft } from 'lucide-react';
import { DEPARTMENT_ICONS } from './JobCard';
import type { JobListing } from '@/types/job';

export function useJobIds(name: string) {
  const key = 'careerpage.advanced.' + name;
  const [ids, setIds] = useState<string[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(data)) return data.filter((id) => typeof id === 'string');
    } catch {}
    return [];
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {
      /* Session only if storage is disabled. */
    }
  }, [ids, key]);
  function track(id: string) {
    setIds((prev) => [id, ...prev.filter((x) => x !== id)]);
  }
  function toggle(id: string) {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }
  return { ids, track, toggle, clear: () => setIds([]) };
}

export function RoleRow({
  job,
  active,
  saved,
  compared,
  disabled,
  applied,
  onSelect,
  onSave,
  onCompare,
}: {
  job: JobListing;
  active: boolean;
  saved: boolean;
  compared: boolean;
  disabled: boolean;
  applied: boolean;
  onSelect: () => void;
  onSave: () => void;
  onCompare: () => void;
}) {
  const Icon = DEPARTMENT_ICONS[job.department];
  return (
    <article className={'role-row' + (active ? ' is-current' : '')}>
      <button className="role-open" onClick={onSelect} aria-pressed={active}>
        <span className="role-industry">
          <Icon size={18} />
          {job.department}
        </span>
        <strong>{job.title}</strong>
        <span className="role-meta">
          {[...new Set([job.location, job.workMode, job.experienceYears])].join(' · ')}
        </span>
        <span className="role-pay">{job.salaryLabel}</span>
        {applied && <span className="block mt-2 text-xs text-blue-700">Demo submitted</span>}
      </button>
      <button
        className="role-save"
        aria-pressed={saved}
        aria-label={(saved ? 'Unsave ' : 'Save ') + job.title}
        onClick={onSave}
      >
        <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <label className="role-compare">
        <input
          type="checkbox"
          checked={compared}
          disabled={disabled}
          onChange={onCompare}
          aria-label={'Compare ' + job.title}
        />{' '}
        Compare
      </label>
    </article>
  );
}

export function Sheet({
  title,
  children,
  close,
  full = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  full?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={full ? 'adv-mobile' : 'adv-sheet'}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="sheet-top">
        {full ? (
          <button onClick={close}>
            <ArrowLeft size={18} />
            Back to Jobs
          </button>
        ) : (
          <>
            <h2>{title}</h2>
            <button aria-label="Close" onClick={close}>
              <X size={20} />
            </button>
          </>
        )}
      </div>
      {children}
    </dialog>
  );
}

export function ShareRole({ job }: { job: JobListing }) {
  const [message, setMessage] = useState('Copy link');
  const origin = window.location.protocol === 'https:' ? window.location.origin : 'https://careerpage-consulting.vercel.app';
  const url = new URL('/jobs/' + job.slug, origin).href;
  return (
    <div className="space-y-4 pb-5">
      <p>{job.title}</p>
      <input
        className="w-full rounded-lg p-3 border text-sm"
        aria-label="Job link"
        value={url}
        readOnly
        onFocus={(e) => e.target.select()}
      />
      <div className="flex flex-wrap items-center gap-5 text-sm text-blue-700">
        <button
          className="flex gap-2 items-center min-h-11"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setMessage('Copied');
            } catch {
              setMessage('Select and copy the link above');
            }
          }}
        >
          <Copy size={16} />
          <span aria-live="polite">{message}</span>
        </button>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={'https://wa.me/?text=' + encodeURIComponent(job.title + ' ' + url)}
        >
          WhatsApp ↗
        </a>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)}
        >
          LinkedIn ↗
        </a>
      </div>
    </div>
  );
}

const fields = [
  ['Industry', 'department'],
  ['Location', 'location'],
  ['Work mode', 'workMode'],
  ['Job type', 'jobType'],
  ['Experience', 'experienceYears'],
  ['Compensation', 'salaryLabel'],
  ['Posted', 'postedDateIso'],
  ['Openings', 'openings'],
] as const;
export function Comparison({
  jobs,
  remove,
  open,
}: {
  jobs: JobListing[];
  remove: (id: string) => void;
  open: (job: JobListing) => void;
}) {
  return (
    <div className="comparison" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">Role</th>
            {jobs.map((job) => (
              <th scope="col" key={job.id}>
                <button
                  className="text-blue-700 text-left hover:underline"
                  onClick={() => open(job)}
                >
                  {job.title}
                </button>
                <button
                  className="block text-xs py-3 text-slate-600"
                  aria-label={'Remove ' + job.title}
                  onClick={() => remove(job.id)}
                >
                  Remove
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {fields.map(([label, key]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              {jobs.map((job) => (
                <td key={job.id}>{job[key] || '—'}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">Skills</th>
            {jobs.map((job) => (
              <td key={job.id}>{job.skills.join(', ')}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
