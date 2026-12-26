import { useState } from 'react';
import { MagnifyingGlass, MapPin, SlidersHorizontal } from '@phosphor-icons/react';
import {
  DEPARTMENTS,
  EXPERIENCE_LEVELS,
  JOB_TYPES,
  POPULAR_LOCATIONS,
  WORK_MODES,
} from '@/data/mockJobs';
import type { DepartmentVertical, ExperienceLevel, JobFilters, JobType } from '@/types/job';

interface JobFiltersBarProps {
  filters: JobFilters;
  departmentCounts: Record<DepartmentVertical, number>;
  availableSkills: string[];
  onChange: (next: JobFilters) => void;
  sorted: boolean;
  extraFilters?: React.ReactNode;
  extraCount?: number;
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
  sorted,
  extraFilters,
  extraCount = 0,
  onReset,
}: JobFiltersBarProps) {
  const [expanded, setExpanded] = useState(false);

  const advancedCount = countActiveAdvancedFilters(filters) + extraCount;
  const hasAnyFilter =
    Boolean(filters.query || filters.location || filters.workMode) || advancedCount > 0;

  function updateField<K extends keyof JobFilters>(key: K, value: JobFilters[K]) {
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
    <section aria-label="Search and filter jobs">
      <form
        role="search"
        className="searchbar"
        onSubmit={(event) => {
          event.preventDefault();
          const results = document.getElementById('jobs-count');
          results?.focus({ preventScroll: true });
          (extraFilters ? results?.closest('.adv-box') : results)?.scrollIntoView({
            block: 'start',
          });
        }}
      >
        <label className="field">
          <MagnifyingGlass aria-hidden="true" />
          <input
            type="search"
            aria-label="Job title, skill or keyword"
            placeholder="Job title, skill or keyword"
            value={filters.query}
            onChange={(e) => updateField('query', e.target.value)}
          />
        </label>
        <label className="field">
          <MapPin aria-hidden="true" />
          <input
            type="search"
            aria-label="City or remote"
            placeholder="City or remote"
            list="job-cities"
            value={filters.location}
            onChange={(e) => updateField('location', e.target.value)}
          />
          <datalist id="job-cities">
            {POPULAR_LOCATIONS.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </label>
        <button className="search-btn">Search Jobs</button>
      </form>
      <div className="controls">
        <div className="modes" role="group" aria-label="Work arrangement">
          {(['', ...WORK_MODES] as const).map((mode) => (
            <button
              key={mode}
              className={filters.workMode === mode ? 'mode active' : 'mode'}
              aria-pressed={filters.workMode === mode}
              onClick={() => updateField('workMode', mode)}
            >
              {mode || 'All roles'}
            </button>
          ))}
        </div>
        <div className="filters">
          {(hasAnyFilter || sorted) && (
            <button className="clear-btn" onClick={onReset}>
              Reset
            </button>
          )}
          <button
            className="filter-btn"
            aria-expanded={expanded}
            aria-controls="advanced-jobs"
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal aria-hidden="true" />
            Advanced Filters{advancedCount > 0 && ' (' + advancedCount + ')'}
          </button>
        </div>
      </div>
      <div id="advanced-jobs" hidden={!expanded} className="filter-panel">
        <label>
          Industry
          <select
            value={filters.department}
            onChange={(e) => updateField('department', e.target.value as DepartmentVertical)}
          >
            <option value="">All industries</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d} ({departmentCounts[d]})
              </option>
            ))}
          </select>
        </label>
        <label>
          Experience
          <select
            value={filters.experienceLevel}
            onChange={(e) => updateField('experienceLevel', e.target.value as ExperienceLevel)}
          >
            <option value="">Any experience</option>
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
        </label>
        <label>
          Location
          <select
            value={filters.location}
            onChange={(e) => updateField('location', e.target.value)}
          >
            <option value="">All locations</option>
            {filters.location && !POPULAR_LOCATIONS.includes(filters.location) && (
              <option>{filters.location}</option>
            )}
            {POPULAR_LOCATIONS.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>
        <label>
          Job type
          <select
            value={filters.jobType}
            onChange={(e) => updateField('jobType', e.target.value as JobType)}
          >
            <option value="">All types</option>
            {JOB_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        {extraFilters}
        <details className="col-span-full">
          <summary className="cursor-pointer py-3 text-sm font-medium">
            Skills {filters.skills.length > 0 && '(' + filters.skills.length + ')'}
          </summary>
          <div className="flex flex-wrap gap-2">
            {availableSkills.map((skill) => (
              <button
                key={skill}
                className="mode border"
                aria-pressed={filters.skills.includes(skill)}
                onClick={() => toggleSkill(skill)}
              >
                {skill}
              </button>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
