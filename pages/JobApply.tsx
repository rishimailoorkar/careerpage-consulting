import { useJobIds } from '@/components/jobs/AdvancedTools';
import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CaretRight } from '@phosphor-icons/react';
import ApplyForm from '@/components/jobs/ApplyForm';
import { MOCK_JOBS } from '@/data/mockJobs';

export default function JobApply() {
  const applied = useJobIds('demo-submitted');
  const { slug } = useParams<{ slug: string }>();

  const job = useMemo(
    () => MOCK_JOBS.find((item) => item.slug === slug) ?? null,
    [slug]
  );

  useEffect(() => {
    document.title = job
      ? `Apply: ${job.title} | Careerpage Consulting`
      : 'Apply | Careerpage Consulting';
  }, [job]);

  if (!job) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-24 text-center space-y-5">
        <h1 className="text-3xl font-semibold tracking-tight text-black">
          Role not found
        </h1>
        <p className="text-sm text-gray-600">
          Select an active opening from Find Jobs to submit your application.
        </p>
        <Link
          to="/jobs"
          className="inline-flex items-center rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
        >
          Browse Open Jobs
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-6 pt-8 md:pt-12 pb-24">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <Link to="/" className="hover:text-black transition-colors">Home</Link>
        <CaretRight size={13} />
        <Link to="/jobs" className="hover:text-black transition-colors">Find Jobs</Link>
        <CaretRight size={13} />
        <Link to={`/jobs/${job.slug}`} className="hover:text-black transition-colors truncate max-w-[200px]">
          {job.title}
        </Link>
        <CaretRight size={13} />
        <span className="font-medium text-black">Apply</span>
      </nav>

      <section className="overflow-hidden rounded-3xl border border-gray-200/90 bg-white shadow-[0_16px_50px_-20px_rgba(9,45,129,0.16)]">
        <div aria-hidden="true" className="h-1.5 w-full recruit-gradient" />

        <div className="p-6 sm:p-8 md:p-10">
          <div className="mb-8 border-b border-gray-100 pb-6">
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-black">
              Job <span className="job-gradient">Application</span>
            </h1>
          </div>
          <p className="mb-5 text-sm text-slate-600">Demo only. Use sample details and a test file. Nothing is sent to a recruiter.</p>
          <ApplyForm job={job} onSubmitted={() => applied.track(job.id)} />
        </div>
      </section>
    </main>
  );
}
