import { useEffect } from 'react';
import { X } from '@phosphor-icons/react';
import JobPreviewPane from '@/components/jobs/JobPreviewPane';
import type { JobListing } from '@/types/job';

interface MobileJobDrawerProps {
  job: JobListing | null;
  onClose: () => void;
  onQuickApply: (job: JobListing) => void;
}

export default function MobileJobDrawer({
  job,
  onClose,
  onQuickApply,
}: MobileJobDrawerProps) {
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
      className="fixed inset-0 z-40 flex items-end bg-black/40 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={job.title}
      onClick={onClose}
    >
      <div
        className="animate-slide-up-sheet w-full max-h-[88vh] overflow-y-auto rounded-t-3xl bg-white p-4 pb-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between px-2">
          <span className="mx-auto h-1.5 w-12 rounded-full bg-gray-300" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close job preview"
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 hover:text-black"
          >
            <X size={20} />
          </button>
        </div>

        <JobPreviewPane job={job} onQuickApply={onQuickApply} />
      </div>
    </div>
  );
}

