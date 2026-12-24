import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { List, X } from '@phosphor-icons/react';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Find Jobs', to: '/jobs' },
  { label: 'Build Resume', to: '/build-resume' },
  { label: 'About', to: '/about' },
] as const;

const RECRUIT_PILL_CLASS =
  'inline-flex items-center justify-center rounded-full bg-black text-white font-medium transition-colors hover:bg-gray-800 recruit-gradient px-4 py-2.5 text-sm';

function isCurrentRoute(pathname: string, to: string): boolean {
  if (to === '/') return pathname === '/';
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isOnLogin = isCurrentRoute(pathname, '/login');
  const visibleItems = NAV_ITEMS.filter(
    ({ to }) => !isCurrentRoute(pathname, to)
  );

  const navLinks = visibleItems.map(({ label, to }) => (
    <Link
      key={to}
      to={to}
      data-cursor-pill=""
      className="text-sm text-gray-700 hover:text-black"
    >
      {label}
    </Link>
  ));

  return (
    <header
      style={{ opacity: 0, animationDelay: '0.1s' }}
      className="animate-fade-in-up relative z-30 w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-2"
    >
      <Link
        to="/"
        data-cursor-pill=""
        className="inline-flex items-center gap-2 font-semibold text-lg tracking-tight"
      >
        <img src="/assets/careerpage.svg" className="w-36 lg:w-44" alt="CareerPage Consulting" />
      </Link>

      <nav aria-label="Primary" className="hidden md:flex gap-8">
        {navLinks}
      </nav>

      <div className="flex items-center gap-4 sm:gap-6">
        {!isOnLogin && (
          <Link
            data-cursor-pill=""
            className="hidden sm:inline text-sm text-gray-700 hover:text-black"
            to="/login"
          >
            Login
          </Link>
        )}
        <a
          data-native-cursor=""
          className={RECRUIT_PILL_CLASS}
          href="https://recruitintell.com/"
          target="_blank"
          rel="noreferrer"
        >
          RecruitIntell
        </a>
        <button
          type="button"
          className="md:hidden"
          aria-controls="mobile-nav"
          aria-expanded={open}
          aria-label="Navigation"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <X size={24} /> : <List size={24} />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="md:hidden absolute top-full inset-x-4 p-5 grid gap-4 bg-white rounded-xl shadow-lg"
        >
          {navLinks}
          {!isOnLogin && (
            <Link
              to="/login"
              data-cursor-pill=""
              className="text-sm text-gray-700 hover:text-black"
            >
              Login
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
