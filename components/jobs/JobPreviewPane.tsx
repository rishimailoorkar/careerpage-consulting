import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Check,
  CheckCircle,
  Clock,
  MapPin,
  ShareNetwork,
  Users,
} from '@phosphor-icons/react';
import type { JobListing } from '@/types/job';

interface JobPreviewPaneProps {
  job: JobListing;
  onQuickApply: (job: JobListing) => void;
}

export default function JobPreviewPane({
  job,
  onQuickApply,
}: JobPreviewPaneProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyLink() {
    const shareUrl = `${window.location.origin}/jobs/${job.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-6 md:p-7 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          {job.department}
        </span>
        <span className="text-xs text-gray-500">
          Req {job.id} · Posted {job.postedAgo}
        </span>
      </div>

      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-black">
        {job.title}
      </h2>

      <div className="mt-4 flex flex-wrap gap-2.5 text-xs text-gray-700">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1.5">
          <MapPin size={14} className="text-blue-700" aria-hidden="true" />
          {job.location} ({job.workMode})
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1.5">
          <Briefcase size={14} className="text-gray-600" aria-hidden="true" />
          {job.jobType}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1.5">
          <Clock size={14} className="text-gray-600" aria-hidden="true" />
          {job.experienceYears}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1.5">
          <Users size={14} className="text-gray-600" aria-hidden="true" />
          {job.openings} {job.openings === 1 ? 'opening' : 'openings'}
        </span>
        <span className="inline-flex items-center rounded-lg bg-black px-3 py-1.5 font-semibold text-white">
          {job.salaryLabel}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-native-cursor=""
          onClick={() => onQuickApply(job)}
          className="inline-flex items-center justify-center rounded-full bg-black text-white font-medium transition-colors hover:bg-gray-800 recruit-gradient px-6 py-2.5 text-sm"
        >
          Quick Apply
        </button>

        <Link
          to={`/jobs/${job.slug}`}
          className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-black hover:border-black transition-colors"
        >
          Full Job Page
        </Link>

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Copy job link"
          className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-2.5 text-xs font-medium text-gray-700 hover:border-black hover:text-black transition-colors"
        >
          {copied ? <Check size={14} className="text-blue-700" /> : <ShareNetwork size={14} />}
          {copied ? 'Copied' : 'Share'}
        </button>
      </div>

      <div className="mt-6 space-y-6 border-t border-gray-200 pt-6">
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Role Overview
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-700">
            {job.summary}
          </p>
        </section>

        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Key Responsibilities
          </h3>
          <ul className="mt-2.5 space-y-2">
            {job.responsibilities.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-700"
              >
                <CheckCircle
                  size={16}
                  className="mt-0.5 shrink-0 text-blue-700"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Requirements
          </h3>
          <ul className="mt-2.5 space-y-2">
            {job.requirements.map((req) => (
              <li
                key={req}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-700"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-black"
                />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Core Skills
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}

