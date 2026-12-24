import { type ReactNode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import PageCursor from '@/components/layout/PageCursor';
import { LiquidCursor } from '@/components/ui/liquid-cursor';
import MagneticCursor from '@/components/ui/magnetic-cursor';
import Hero from '@/hero';
import FindJobs from '@/pages/FindJobs';
import JobApply from '@/pages/JobApply';
import JobDetail from '@/pages/JobDetail';
import PlaceholderPage from '@/pages/PlaceholderPage';

const EXTERNAL_TO_LOCAL_ROUTE: Record<string, string> = {
  'https://careerpageconsulting.com/': '/',
  'https://careerpageconsulting.com': '/',
  'https://careerpageconsulting.com/jobs/': '/jobs',
  'https://careerpageconsulting.com/jobs': '/jobs',
  'https://resume.careerpageconsulting.com/': '/build-resume',
  'https://resume.careerpageconsulting.com': '/build-resume',
  'https://careerpageconsulting.com/about/': '/about',
  'https://careerpageconsulting.com/about': '/about',
  'https://resume.careerpageconsulting.com/login': '/login',
  'https://resume.careerpageconsulting.com/login/': '/login',
};

function ScrollAndRouteBridge() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    function handleLinkClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target =
        event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href) return;
      const localRoute = EXTERNAL_TO_LOCAL_ROUTE[href];
      if (!localRoute) return;

      event.preventDefault();
      navigate(localRoute);
    }

    document.addEventListener('click', handleLinkClick);
    return () => document.removeEventListener('click', handleLinkClick);
  }, [navigate]);

  return null;
}

function PageShell({
  children,
  showLiquidCursor = false,
}: {
  children: ReactNode;
  showLiquidCursor?: boolean;
}) {
  return (
    <div className="relative isolate min-h-screen flex flex-col bg-white text-black">
      {showLiquidCursor && <LiquidCursor />}
      <Navbar />
      <div className="relative z-10 flex-1 w-full">{children}</div>
      <Footer />
      <PageCursor />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollAndRouteBridge />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <MagneticCursor />
            </>
          }
        />
        <Route
          path="/jobs"
          element={
            <PageShell showLiquidCursor>
              <FindJobs />
            </PageShell>
          }
        />
        <Route
          path="/jobs/:slug"
          element={
            <PageShell showLiquidCursor>
              <JobDetail />
            </PageShell>
          }
        />
        <Route
          path="/jobs/:slug/apply"
          element={
            <PageShell showLiquidCursor>
              <JobApply />
            </PageShell>
          }
        />
        <Route
          path="/build-resume"
          element={
            <PageShell>
              <PlaceholderPage
                title="Build"
                accent="Resume"
                description="We are building this page next in our page-by-page rollout."
              />
            </PageShell>
          }
        />
        <Route
          path="/about"
          element={
            <PageShell>
              <PlaceholderPage
                title="About"
                accent="Careerpage"
                description="We are building this page next in our page-by-page rollout."
              />
            </PageShell>
          }
        />
        <Route
          path="/login"
          element={
            <PageShell>
              <PlaceholderPage
                title="Portal"
                accent="Login"
                description="We are building this page next in our page-by-page rollout."
              />
            </PageShell>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
