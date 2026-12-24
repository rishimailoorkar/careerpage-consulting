import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Briefcase,
  CaretRight,
  ChartBar,
  Check,
  CheckCircle,
  Clock,
  MapPin,
  Rocket,
  ShareNetwork,
  Users,
} from '@phosphor-icons/react';
import { MOCK_JOBS } from '@/data/mockJobs';
import type { JobListing } from '@/types/job';

const HIRING_STEPS = [
  ['Source', ChartBar, 'Resume & vertical fit review'],
  ['Screen', BookOpen, 'Recruiter & skill calibration'],
  ['Interview', Users, 'Technical & leadership rounds'],
  ['Hire', Rocket, 'Offer rollout & onboarding'],
] as const;

function buildJobPostingSchema(job: JobListing) {
  return {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: job.title,
    description: `${job.summary} Responsibilities: ${job.responsibilities.join(' ')}`,
    datePosted: job.postedDateIso,
    validThrough: job.validThroughIso,
    employmentType: job.jobType.toUpperCase().replace('-', '_'),
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Careerpage Consulting',
      sameAs: 'https://careerpageconsulting.com',
    },
    jobLocationType: job.workMode === 'Remote' ? 'TELECOMMUTE' : undefined,
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location,
        addressCountry: 'IN',
      },
    },
  };
}

export default function JobDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [copied, setCopied] = useState(false);

  const job = useMemo(
    () => MOCK_JOBS.find((item) => item.slug === slug) ?? null,
    [slug]
  );

  const relatedJobs = useMemo(() => {
    if (!job) return [];
    return MOCK_JOBS.filter(
      (item) => item.department === job.department && item.slug !== job.slug
    ).slice(0, 3);
  }, [job]);

  useEffect(() => {
    if (!job) {
      document.title = 'Job Not Found | Careerpage Consulting';
      return;
    }
    document.title = `${job.title} | Careerpage Consulting`;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(buildJobPostingSchema(job));
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, [job]);

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (!job) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-24 text-center space-y-5">
        <h1 className="text-3xl font-semibold tracking-tight text-black">
          This job listing is no longer available
        </h1>
        <p className="text-sm text-gray-600">
          The mandate may have closed or moved. Explore all currently active positions.
        </p>
        <Link
          to="/jobs"
          className="inline-flex items-center rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
        >
          Back to Find Jobs
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 pt-8 md:pt-12 pb-24">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <Link to="/" className="hover:text-black">Home</Link>
        <CaretRight size={13} />
        <Link to="/jobs" className="hover:text-black">Find Jobs</Link>
        <CaretRight size={13} />
        <span className="font-medium text-black truncate max-w-xs sm:max-w-md">{job.title}</span>
      </nav>

      <header className="rounded-3xl border border-gray-200 bg-white p-6 md:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            {job.department}
          </span>
          <span className="text-xs text-gray-500">
            Req {job.id} · Posted {job.postedAgo}
          </span>
        </div>

        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-black leading-[1.15]">
          {job.title}
        </h1>

        <div className="mt-5 flex flex-wrap gap-3 text-sm text-gray-700">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3.5 py-2">
            <MapPin size={15} className="text-blue-700" />
            {job.location} ({job.workMode})
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3.5 py-2">
            <Briefcase size={15} className="text-gray-600" />
            {job.jobType}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3.5 py-2">
            <Clock size={15} className="text-gray-600" />
            {job.experienceYears}
          </span>
          <span className="inline-flex items-center rounded-lg bg-black px-3.5 py-2 font-semibold text-white">
            {job.salaryLabel}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to={`/jobs/${job.slug}/apply`}
            data-native-cursor=""
            className="inline-flex items-center rounded-full bg-black text-white font-medium transition-colors hover:bg-gray-800 recruit-gradient px-8 py-3 text-sm"
          >
            Apply
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-3 text-sm text-gray-700 hover:border-black hover:text-black transition-colors"
          >
            {copied ? <Check size={15} className="text-blue-700" /> : <ShareNetwork size={15} />}
            {copied ? 'Link Copied' : 'Share Role'}
          </button>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8 space-y-8">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8 space-y-3">
            <h2 className="text-xl font-semibold tracking-tight text-black">
              Role Overview
            </h2>
            <p className="text-sm md:text-base leading-relaxed text-gray-700">
              {job.summary}
            </p>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-black">
              Key Responsibilities
            </h2>
            <ul className="space-y-3">
              {job.responsibilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm md:text-base leading-relaxed text-gray-700"
                >
                  <CheckCircle
                    size={18}
                    className="mt-1 shrink-0 text-blue-700"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-black">
              Requirements &amp; Qualifications
            </h2>
            <ul className="space-y-3">
              {job.requirements.map((req) => (
                <li
                  key={req}
                  className="flex items-start gap-3 text-sm md:text-base leading-relaxed text-gray-700"
                >
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-gray-100">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Core Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-medium text-gray-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-black">
              Careerpage Hiring Process
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {HIRING_STEPS.map(([stage, Icon, desc]) => (
                <div
                  key={stage}
                  className="border-t border-gray-200 pt-4 space-y-1.5"
                >
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-black">
                    <Icon size={16} className="text-blue-700" />
                    {stage}
                  </div>
                  <p className="text-xs text-gray-600">{desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-black">
              Role Snapshot
            </h2>
            <dl className="text-sm">
              {[
                ['Requisition ID', job.id],
                ['Vertical', job.department],
                ['Location', job.location],
                ['Work Mode', job.workMode],
                ['Employment', job.jobType],
                ['Experience', job.experienceYears],
                ['Compensation', job.salaryLabel],
                ['Openings', String(job.openings)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between border-t border-gray-200 py-3"
                >
                  <dt className="text-gray-500">{label}</dt>
                  <dd className="font-medium text-black text-right">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="border-t border-gray-200 pt-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Benefits &amp; Highlights
              </p>
              <ul className="space-y-2 text-xs text-gray-700">
                {job.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle size={14} className="mt-0.5 shrink-0 text-blue-700" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={`/jobs/${job.slug}/apply`}
              data-native-cursor=""
              className="inline-flex w-full items-center justify-center rounded-full bg-black py-3 text-center text-sm font-medium text-white transition-colors hover:bg-gray-800 recruit-gradient"
            >
              Apply
            </Link>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 space-y-2">
            <p className="text-sm font-semibold text-black">
              Want to tailor your resume first?
            </p>
            <p className="text-xs text-gray-600 leading-relaxed">
              Use Careerpage&apos;s ATS keyword guidance before submitting your profile.
            </p>
            <Link
              to="/build-resume"
              className="inline-block pt-1 text-xs font-semibold text-blue-700 hover:text-black"
            >
              Go to Build Resume
            </Link>
          </div>
        </aside>
      </div>

      {relatedJobs.length > 0 && (
        <section className="mt-14 border-t border-gray-200 pt-10 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-medium tracking-tight text-black">
              More roles in {job.department}
            </h2>
            <Link
              to={`/jobs?department=${encodeURIComponent(job.department)}`}
              className="text-sm font-medium text-blue-700 hover:text-black"
            >
              View all
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {relatedJobs.map((item) => (
              <Link
                key={item.id}
                data-cursor-dot=""
                to={`/jobs/${item.slug}`}
                className="rounded-2xl border border-gray-200 bg-white p-5 hover:border-black transition-colors space-y-2"
              >
                <p className="text-xs font-medium text-blue-700">
                  {item.location} · {item.workMode}
                </p>
                <h3 className="font-semibold tracking-tight text-black">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600">{item.salaryLabel}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
