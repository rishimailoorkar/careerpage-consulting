import { Link } from 'react-router-dom';
import { MapPin, Star } from '@phosphor-icons/react';

export default function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-semibold text-base tracking-tight text-black"
          >
            <Star size={18} weight="fill" />
            Careerpage Consulting
          </Link>
          <p className="text-sm text-gray-600 flex items-center gap-1.5">
            <MapPin size={15} className="text-blue-700 shrink-0" />
            Clayworks Create Campus, Bengaluru · Executive Search &amp; Recruitment
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-sm text-gray-700">
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <Link to="/jobs" className="hover:text-black transition-colors">
            Find Jobs
          </Link>
          <Link to="/build-resume" className="hover:text-black transition-colors">
            Build Resume
          </Link>
          <Link to="/about" className="hover:text-black transition-colors">
            About
          </Link>
          <Link to="/login" className="hover:text-black transition-colors">
            Login
          </Link>
          <a
            href="https://recruitintell.com/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-blue-700 hover:text-black transition-colors"
          >
            RecruitIntell
          </a>
        </nav>
      </div>

      <div className="border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-gray-500">
          <span>© 2026 Careerpage Consulting. All rights reserved.</span>
          <span>Powered by RecruitIntell ATS</span>
        </div>
      </div>
    </footer>
  );
}
