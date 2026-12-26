import { type ChangeEvent, type DragEvent, type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CaretDown,
  CheckCircle,
  FileText,
  Trash,
  UploadSimple,
  X,
} from '@phosphor-icons/react';
import { submitApplication } from '@/services/jobsApi';
import type {
  JobApplicationInput,
  JobApplicationResult,
  JobListing,
} from '@/types/job';

interface ApplyFormProps {
  job: JobListing;
  onPreviewSubmit?: () => void;
  onDone?: () => void;
}

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

const QUALIFICATION_OPTIONS = [
  'High School / 12th',
  'Diploma',
  "Bachelor's Degree",
  "Master's Degree",
  'MBA / PGDM',
  'PhD / Doctorate',
  'Other',
] as const;

const EXPERIENCE_OPTIONS = [
  'Fresher (0 years)',
  '0–1 years',
  '1–2 years',
  '2–5 years',
  '5–8 years',
  '8–12 years',
  '12+ years',
] as const;

const NOTICE_OPTIONS = [
  'Immediate',
  '15 days',
  '30 days',
  '60 days',
  '90 days',
  'Currently Serving Notice',
] as const;

const BASE_INPUT_CLASS =
  'w-full rounded-xl border bg-gray-50/60 px-4 py-2.5 text-sm text-black placeholder:text-gray-400 transition-all duration-150 focus:bg-white focus:outline-none focus:ring-4';

const LABEL_CLASS = 'mb-1.5 block text-[13px] font-medium text-gray-900';

const SECTION_HEADING_CLASS =
  'text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700';

function inputClassName(hasError: boolean): string {
  return `${BASE_INPUT_CLASS} ${
    hasError
      ? 'border-red-400 focus:border-red-600 focus:ring-red-600/10'
      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 focus:border-blue-700 focus:ring-blue-700/10'
  }`;
}

function selectClassName(hasValue: boolean, hasError: boolean): string {
  return `${inputClassName(hasError)} appearance-none pr-10 ${
    hasValue ? 'text-black' : 'text-gray-400'
  }`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateResumeFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    return 'Please upload a PDF or DOCX file.';
  }
  if (file.size > MAX_RESUME_BYTES) {
    return 'Resume file must be 5 MB or smaller.';
  }
  return null;
}

export default function ApplyForm({ job, onDone, onPreviewSubmit }: ApplyFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<JobApplicationResult | null>(null);
  const [otherQualification, setOtherQualification] = useState('');

  const [form, setForm] = useState<JobApplicationInput>({
    jobId: job.id,
    jobTitle: job.title,
    fullName: '',
    email: '',
    phone: '',
    currentLocation: '',
    highestQualification: '',
    totalExperience: '',
    currentCompany: '',
    expectedCtcAnnual: '',
    noticePeriod: '',
    resumeFile: null,
  });

  function setField<K extends keyof JobApplicationInput>(
    key: K,
    value: JobApplicationInput[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function handleFileSelection(file: File | undefined) {
    if (!file) return;
    const error = validateResumeFile(file);
    if (error) {
      setErrors((prev) => ({ ...prev, resumeFile: error }));
      return;
    }
    setField('resumeFile', file);
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    handleFileSelection(e.target.files?.[0]);
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    handleFileSelection(e.dataTransfer.files?.[0]);
  }

  function validateForm(): boolean {
    const nextErrors: Record<string, string> = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (!form.currentLocation.trim()) {
      nextErrors.currentLocation = 'Current location is required.';
    }
    if (!form.highestQualification) {
      nextErrors.highestQualification = 'Please select your highest qualification.';
    } else if (form.highestQualification === 'Other' && !otherQualification.trim()) {
      nextErrors.highestQualification = 'Please enter your highest qualification.';
    }
    if (!form.totalExperience) {
      nextErrors.totalExperience = 'Please select your total work experience.';
    }
    if (!form.resumeFile) {
      nextErrors.resumeFile = 'Please upload your CV / Resume (PDF or DOCX).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload: JobApplicationInput =
        form.highestQualification === 'Other'
          ? { ...form, highestQualification: otherQualification.trim() }
          : form;
      const confirmation = onPreviewSubmit ? {
        referenceId: 'DEMO-' + job.id,
        submittedAtIso: new Date().toISOString(),
        applicantName: payload.fullName.trim(),
        jobTitle: job.title,
        resumeFileName: payload.resumeFile?.name ?? '',
      } : await submitApplication(payload);
      setResult(confirmation);
      onPreviewSubmit?.();
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="py-4 text-center space-y-5">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <CheckCircle size={28} />
        </span>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            {onPreviewSubmit ? "Demo application completed" : "Application Submitted"}
          </p>
          <h3 className="text-2xl font-semibold tracking-tight text-black">
            Thank you, {result.applicantName}
          </h3>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            {onPreviewSubmit ? "This preview did not send your details to a recruiter." : <>Your application for <strong className="text-black">{result.jobTitle}</strong> has
            been submitted.</>}
          </p>
        </div>

        <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-gray-50 p-4 text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-500">Reference ID</span>
            <span className="font-semibold text-black">{result.referenceId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Attached Resume</span>
            <span className="font-medium text-gray-800">{result.resumeFileName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Pipeline Status</span>
            <span className="font-medium text-blue-700">{onPreviewSubmit ? "Demo only" : "Received by Careerpage Consulting"}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {onDone ? (
            <button
              type="button"
              onClick={onDone}
              className="rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
            >
              Back to Jobs
            </button>
          ) : (
            <Link
              to="/jobs"
              className="rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
            >
              Browse More Jobs
            </Link>
          )}

        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="space-y-4">
        <p className={SECTION_HEADING_CLASS}>Personal Details</p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="apply-fullName" className={LABEL_CLASS}>
              1. Full Name <span className="text-blue-700">*</span>
            </label>
            <input
              id="apply-fullName"
              type="text"
              value={form.fullName}
              onChange={(e) => setField('fullName', e.target.value)}
              placeholder="Enter your full name"
              className={inputClassName(Boolean(errors.fullName))}
            />
            {errors.fullName && <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="apply-email" className={LABEL_CLASS}>
              2. Email Address <span className="text-blue-700">*</span>
            </label>
            <input
              id="apply-email"
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="Enter your email"
              className={inputClassName(Boolean(errors.email))}
            />
            {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="apply-phone" className={LABEL_CLASS}>
              3. Mobile Number <span className="text-blue-700">*</span>
            </label>
            <input
              id="apply-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="Enter mobile number"
              className={inputClassName(Boolean(errors.phone))}
            />
            {errors.phone && <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="apply-location" className={LABEL_CLASS}>
              4. Current Location <span className="text-blue-700">*</span>
            </label>
            <input
              id="apply-location"
              type="text"
              value={form.currentLocation}
              onChange={(e) => setField('currentLocation', e.target.value)}
              placeholder="City, State"
              className={inputClassName(Boolean(errors.currentLocation))}
            />
            {errors.currentLocation && (
              <p className="mt-1.5 text-xs text-red-600">{errors.currentLocation}</p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-gray-100 pt-7">
        <p className={SECTION_HEADING_CLASS}>Background &amp; Expectations</p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="apply-qualification" className={LABEL_CLASS}>
              5. Highest Qualification <span className="text-blue-700">*</span>
            </label>
            <div className="relative">
              {form.highestQualification === 'Other' ? (
                <>
                  <input
                    id="apply-qualification"
                    type="text"
                    value={otherQualification}
                    autoFocus
                    onChange={(e) => {
                      setOtherQualification(e.target.value);
                      if (errors.highestQualification) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.highestQualification;
                          return next;
                        });
                      }
                    }}
                    placeholder="Enter your highest qualification"
                    className={`${inputClassName(Boolean(errors.highestQualification))} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setOtherQualification('');
                      setField('highestQualification', '');
                    }}
                    aria-label="Back to qualification list"
                    title="Back to qualification list"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-500 hover:bg-gray-200/70 hover:text-black transition-colors"
                  >
                    <X size={15} />
                  </button>
                </>
              ) : (
                <>
                  <select
                    id="apply-qualification"
                    value={form.highestQualification}
                    onChange={(e) => setField('highestQualification', e.target.value)}
                    className={selectClassName(
                      Boolean(form.highestQualification),
                      Boolean(errors.highestQualification)
                    )}
                  >
                    <option value="" disabled>
                      Select qualification
                    </option>
                    {QUALIFICATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="text-black">
                        {opt}
                      </option>
                    ))}
                  </select>
                  <CaretDown
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-700"
                  />
                </>
              )}
            </div>
            {errors.highestQualification && (
              <p className="mt-1.5 text-xs text-red-600">{errors.highestQualification}</p>
            )}
          </div>

          <div>
            <label htmlFor="apply-experience" className={LABEL_CLASS}>
              6. Total Work Experience <span className="text-blue-700">*</span>
            </label>
            <div className="relative">
              <select
                id="apply-experience"
                value={form.totalExperience}
                onChange={(e) => setField('totalExperience', e.target.value)}
                className={selectClassName(
                  Boolean(form.totalExperience),
                  Boolean(errors.totalExperience)
                )}
              >
                <option value="" disabled>
                  Select experience
                </option>
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="text-black">
                    {opt}
                  </option>
                ))}
              </select>
              <CaretDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-700"
              />
            </div>
            {errors.totalExperience && (
              <p className="mt-1.5 text-xs text-red-600">{errors.totalExperience}</p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          <div>
            <label htmlFor="apply-company" className={LABEL_CLASS}>
              7. Current / Previous Company
            </label>
            <input
              id="apply-company"
              type="text"
              value={form.currentCompany}
              onChange={(e) => setField('currentCompany', e.target.value)}
              placeholder="Enter company name"
              className={inputClassName(false)}
            />
          </div>

          <div>
            <label htmlFor="apply-expected-ctc" className={LABEL_CLASS}>
              8. Expected CTC (Annual)
            </label>
            <input
              id="apply-expected-ctc"
              type="text"
              value={form.expectedCtcAnnual}
              onChange={(e) => setField('expectedCtcAnnual', e.target.value)}
              placeholder="Enter expected salary"
              className={inputClassName(false)}
            />
          </div>

          <div className="sm:col-span-2 md:col-span-1">
            <label htmlFor="apply-notice" className={LABEL_CLASS}>
              9. Notice Period
            </label>
            <div className="relative">
              <select
                id="apply-notice"
                value={form.noticePeriod}
                onChange={(e) => setField('noticePeriod', e.target.value)}
                className={selectClassName(Boolean(form.noticePeriod), false)}
              >
                <option value="">Select notice period</option>
                {NOTICE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="text-black">
                    {opt}
                  </option>
                ))}
              </select>
              <CaretDown
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-blue-700"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-gray-100 pt-7">
        <p className={SECTION_HEADING_CLASS}>Resume</p>

        <div>
          <span className={LABEL_CLASS}>
            10. Upload Resume <span className="text-blue-700">*</span>
          </span>

          {!form.resumeFile ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`group flex cursor-pointer flex-col items-start justify-between gap-4 rounded-2xl border-2 border-dashed px-5 py-5 transition-all sm:flex-row sm:items-center ${
                dragging
                  ? 'border-blue-700 bg-blue-50/70'
                  : errors.resumeFile
                    ? 'border-red-400 bg-red-50/20'
                    : 'border-gray-200 bg-gray-50/60 hover:border-blue-600 hover:bg-blue-50/30'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-700 transition-colors group-hover:border-blue-700 group-hover:bg-blue-700 group-hover:text-white">
                  <UploadSimple size={22} aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-sm font-semibold text-black">
                    Upload your CV / Resume
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500">
                    PDF or DOCX · Max 5 MB
                  </span>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white px-5 py-2 text-xs font-semibold text-black shadow-sm transition-colors group-hover:border-blue-700 group-hover:bg-blue-700 group-hover:text-white">
                Choose File
              </span>
              <input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileInput}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/50 px-5 py-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-blue-700 border border-blue-100">
                  <FileText size={20} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-black">
                    {form.resumeFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(form.resumeFile.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setField('resumeFile', null)}
                aria-label="Remove uploaded resume"
                className="rounded-full p-2 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <Trash size={16} />
              </button>
            </div>
          )}

          {errors.resumeFile && (
            <p className="mt-1.5 text-xs text-red-600">{errors.resumeFile}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-gray-500">
          <span className="font-semibold text-blue-700">*</span> Required fields
        </span>
        <button
          type="submit"
          data-native-cursor=""
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-full bg-black text-white font-medium transition-all hover:shadow-md hover:brightness-110 recruit-gradient px-9 py-3 text-sm disabled:opacity-60 sm:w-auto"
        >
          {submitting ? 'Submitting...' : onPreviewSubmit ? 'Simulate submission' : 'Submit Application'}
        </button>
      </div>
    </form>
  );
}
