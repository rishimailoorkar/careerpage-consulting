import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X } from '@phosphor-icons/react';
import ApplyForm from '@/components/jobs/ApplyForm';
import type { JobListing } from '@/types/job';

interface QuickApplyModalProps {
  job: JobListing | null;
  onClose: () => void;
}

export default function QuickApplyModal({ job, onClose }: QuickApplyModalProps) {
  useEffect(() => {
    if (!job) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [job, onClose]);

  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-apply-title"
      onClick={onClose}
    >
      <div
        className="animate-slide-up-sheet w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 md:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <p className="text-xs font-medium text-blue-700">{job.department}</p>
            <h2
              id="quick-apply-title"
              className="mt-0.5 text-xl font-semibold tracking-tight text-black"
            >
              Quick Apply · {job.title}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              {job.location} ({job.workMode}) · {job.salaryLabel}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/jobs/${job.slug}/apply`}
              onClick={onClose}
              title="Open dedicated apply page"
              className="inline-flex items-center rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-black hover:text-black"
            >
              Full Page
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close application modal"
              className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 hover:text-black"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <ApplyForm job={job} onDone={onClose} />
      </div>
    </div>
  );
}
