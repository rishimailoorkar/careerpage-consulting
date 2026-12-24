import { useState } from 'react';
import {
  ArrowCounterClockwise,
  CaretDown,
  MagnifyingGlass,
  MapPin,
  SlidersHorizontal,
  X,
} from '@phosphor-icons/react';
import {
  DEPARTMENTS,
  EXPERIENCE_LEVELS,
  JOB_TYPES,
  POPULAR_LOCATIONS,
  WORK_MODES,
} from '@/data/mockJobs';
import type {
  DepartmentVertical,
  ExperienceLevel,
  JobFilters,
  JobType,
  WorkMode,
} from '@/types/job';

interface JobFiltersBarProps {
  filters: JobFilters;
  departmentCounts: Record<DepartmentVertical, number>;
  availableSkills: string[];
  onChange: (next: JobFilters) => void;
  onReset: () => void;
}

function countActiveAdvancedFilters(filters: JobFilters): number {
  let count = 0;
  if (filters.department) count += 1;
  if (filters.jobType) count += 1;
  if (filters.experienceLevel) count += 1;
  count += filters.skills.length;
  return count;
}

export default function JobFiltersBar({
  filters,
  departmentCounts,
  availableSkills,
  onChange,
  onReset,
}: JobFiltersBarProps) {
  const [expanded, setExpanded] = useState(false);

  const advancedCount = countActiveAdvancedFilters(filters);
  const hasAnyFilter =
    Boolean(filters.query || filters.location || filters.workMode) ||
    advancedCount > 0;

  function updateField<K extends keyof JobFilters>(
    key: K,
    value: JobFilters[K]
  ) {
    onChange({ ...filters, [key]: value });
  }

  function toggleSkill(skill: string) {
    const exists = filters.skills.includes(skill);
    const nextSkills = exists
      ? filters.skills.filter((s) => s !== skill)
      : [...filters.skills, skill];
    updateField('skills', nextSkills);
  }

  return (
    <section aria-label="Search and filter jobs" className="space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
        <div className="grid gap-2 md:grid-cols-[1fr_240px_auto] md:items-center">
          <label className="flex items-center gap-3 px-3 py-2">
            <MagnifyingGlass size={18} className="text-gray-500 shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => updateField('query', e.target.value)}
              placeholder="Role title, skill, or keyword..."
              aria-label="Search job title or skill"
              className="w-full bg-transparent text-sm text-black placeholder:text-gray-400 focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-3 border-t border-gray-100 px-3 py-2 md:border-l md:border-t-0">
            <MapPin size={18} className="text-blue-700 shrink-0" aria-hidden="true" />
            <input
              type="text"
              list="job-locations-list"
              value={filters.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="City or Remote"
              aria-label="Filter by location"
              className="w-full bg-transparent text-sm text-black placeholder:text-gray-400 focus:outline-none"
            />
            <datalist id="job-locations-list">
              {POPULAR_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </label>

          <div className="flex items-center gap-2 px-1 pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:border-black transition-colors"
            >
              <SlidersHorizontal size={15} />
              Filters
              {advancedCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-700 px-1.5 text-xs font-semibold text-white">
                  {advancedCount}
                </span>
              )}
              <CaretDown
                size={15}
                className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Work mode"
          className="inline-flex flex-wrap items-center rounded-lg bg-gray-100 p-1"
        >
          {(['', ...WORK_MODES] as const).map((mode, idx) => {
            const active = filters.workMode === mode;
            const label = mode === '' ? 'All Modes' : mode;
            return (
              <div key={label} className="inline-flex items-center">
                {idx > 0 && (
                  <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-gray-300" />
                )}
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('workMode', mode as WorkMode | '')}
                  className={`rounded-md px-3.5 py-1.5 text-sm transition-colors ${
                    active
                      ? 'bg-white font-medium text-black shadow-sm'
                      : 'text-gray-600 hover:text-black'
                  }`}
                >
                  {label}
                </button>
              </div>
            );
          })}
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-black transition-colors"
          >
            <ArrowCounterClockwise size={14} />
            Clear all filters
          </button>
        )}
      </div>

      {expanded && (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="filter-department"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Department / Vertical
              </label>
              <select
                id="filter-department"
                value={filters.department}
                onChange={(e) =>
                  updateField(
                    'department',
                    e.target.value as DepartmentVertical | ''
                  )
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-black focus:border-blue-700 focus:outline-none"
              >
                <option value="">All Departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept} ({departmentCounts[dept]})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-job-type"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Job Type
              </label>
              <select
                id="filter-job-type"
                value={filters.jobType}
                onChange={(e) =>
                  updateField('jobType', e.target.value as JobType | '')
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-black focus:border-blue-700 focus:outline-none"
              >
                <option value="">All Types</option>
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-experience"
                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                Experience Level
              </label>
              <select
                id="filter-experience"
                value={filters.experienceLevel}
                onChange={(e) =>
                  updateField(
                    'experienceLevel',
                    e.target.value as ExperienceLevel | ''
                  )
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-black focus:border-blue-700 focus:outline-none"
              >
                <option value="">Any Experience</option>
                {EXPERIENCE_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Core Skills
            </p>
            <div className="flex flex-wrap gap-2">
              {availableSkills.slice(0, 14).map((skill) => {
                const selected = filters.skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleSkill(skill)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-black text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {skill}
                    {selected && <X size={12} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
