import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star } from '@phosphor-icons/react';

interface PlaceholderPageProps {
  title: string;
  accent: string;
  description: string;
}

export default function PlaceholderPage({
  title,
  accent,
  description,
}: PlaceholderPageProps) {
  useEffect(() => {
    document.title = `${title} ${accent} | Careerpage Consulting`;
  }, [title, accent]);

  return (
    <main className="max-w-4xl mx-auto px-6 pt-16 md:pt-24 pb-32 text-center space-y-6">
      <div className="inline-flex items-center gap-2 text-sm font-medium text-black">
        <span className="w-6 h-6 rounded border border-gray-300 grid place-items-center">
          <Star size={14} weight="fill" />
        </span>
        Careerpage Consulting
      </div>

      <h1 className="text-4xl sm:text-5xl md:text-6xl font-normal leading-[1.1] tracking-tight text-black">
        {title} <span className="job-gradient">{accent}</span>
      </h1>

      <p className="text-base md:text-lg text-gray-600 max-w-xl mx-auto">
        {description}
      </p>

      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/jobs"
          className="inline-flex items-center rounded-full bg-black px-7 py-3 text-sm font-medium text-white hover:bg-gray-800 transition-colors"
        >
          Explore Find Jobs
        </Link>
        <Link
          to="/"
          className="rounded-full border border-gray-300 px-6 py-3 text-sm font-medium text-black hover:border-black transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
