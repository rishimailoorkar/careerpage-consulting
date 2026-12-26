import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { Label } from './company';
import FloatingDotsCta from './ui/floating-dots-cta';
import { EMPTY_FILTERS, fetchJobs, filterJobs } from '@/services/jobsApi';
import { toSearchParams } from '@/services/jobSearch';
import type { JobListing } from '@/types/job';

export default function HomeSearch() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    fetchJobs(EMPTY_FILTERS)
      .then(setJobs)
      .catch(() => setJobs([]));
  }, []);

  const filters = { ...EMPTY_FILTERS, query: query.trim(), location: location.trim() };
  const keyword = filters.query.toLowerCase();
  function relevance(job: JobListing) {
    const title = job.title.toLowerCase();
    if (title.startsWith(keyword)) return 3;
    if (title.includes(keyword)) return 2;
    return job.skills.some((skill) => skill.toLowerCase().includes(keyword)) ? 1 : 0;
  }
  const matches = filterJobs(jobs, filters)
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 5);
  const show = open && matches.length > 0;

  function choose(job: JobListing) {
    setQuery(job.title);
    setOpen(false);
    setActive(-1);
  }

  return (
    <section className="career-panel" aria-labelledby="home-search-title">
      <Label>Job Search</Label>
      <h2 id="home-search-title">
        Explore roles that match
        <br /> your ambitions.
      </h2>
      <form
        className="panel-form"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          navigate({ pathname: '/jobs', search: toSearchParams(filters).toString() });
        }}
      >
        <div
          className="panel-field relative"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
          }}
        >
          <Search aria-hidden="true" />
          <input
            type="text"
            role="combobox"
            autoComplete="off"
            placeholder="Ex: Product Designer"
            aria-label="Job title or skill"
            aria-autocomplete="list"
            aria-controls="role-options"
            aria-expanded={show}
            aria-activedescendant={show && active >= 0 ? 'role-' + active : undefined}
            value={query}
            onFocus={() => {
              setOpen(true);
              setActive(-1);
            }}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Escape') setOpen(false);
              if (event.key === 'Enter' && show && matches[active]) {
                event.preventDefault();
                choose(matches[active]);
              }
              if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && matches.length) {
                event.preventDefault();
                const next =
                  event.key === 'ArrowDown'
                    ? (active + 1) % matches.length
                    : active <= 0
                      ? matches.length - 1
                      : active - 1;
                setOpen(true);
                setActive(next);
                requestAnimationFrame(() =>
                  document.getElementById('role-' + next)?.scrollIntoView({ block: 'nearest' }),
                );
              }
            }}
          />
          <ul id="role-options" role="listbox" aria-label="Matching jobs" hidden={!show}>
            {matches.map((job, i) => (
              <li
                key={job.id}
                id={'role-' + i}
                role="option"
                aria-selected={i === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(job)}
              >
                {job.title}
                <small>
                  {job.location} · {job.workMode}
                </small>
              </li>
            ))}
          </ul>
          {open && jobs.length > 0 && !matches.length && (
            <span className="panel-empty" role="status">
              No matching roles. Try another title or location.
            </span>
          )}
        </div>
        <label className="panel-field panel-city">
          <MapPin aria-hidden="true" />
          <input
            aria-label="City or remote"
            placeholder="Bengaluru"
            list="home-cities"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
          <datalist id="home-cities">
            {Array.from(new Set([...jobs.map((job) => job.location), 'Remote']))
              .sort()
              .map((city) => (
                <option key={city} value={city} />
              ))}
          </datalist>
        </label>
        <FloatingDotsCta type="submit" label="Search Jobs" data-native-cursor="" />
      </form>
    </section>
  );
}
