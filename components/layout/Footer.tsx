const home = 'https://careerpageconsulting.com/';
const jobs = home + 'jobs/';

export default function Footer() {
  const assets = window.location.protocol === 'file:' ? './assets' : '/assets';
  return (
    <footer className="career-footer relative isolate overflow-hidden text-left">
      <img src={assets + '/footer.svg'} alt="" className="footer-art" />
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center text-gray-900">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-tight">
            Your next<br /><span className="job-gradient">opportunity is waiting.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base sm:text-lg text-gray-700">
            Explore available roles and take a step towards the career you want.
          </p>
          <a className="mt-8 inline-flex rounded-full bg-black px-8 py-3 text-base font-medium text-white transition-colors hover:bg-gray-800" href={jobs}>Explore Jobs</a>
        </div>
        <div className="footer-details grid gap-8 text-sm sm:text-base text-white">
          <div>
            <a className="inline-block" href={home}><img src={assets + '/careerpage-white.svg'} alt="CareerPage – Think Talent" className="w-48 lg:w-56" /></a>
            <img src={assets + '/social.svg'} alt="Meta, X, Instagram, Google" className="mt-6 w-48 lg:w-56" />
          </div>
          <nav aria-label="Footer" className="flex flex-col items-start gap-1">
            <h3 className="mb-2 font-semibold">Quick Links</h3>
            <a href={home}>Home</a>
            <a href={home + 'about/'}>About</a>
            <a href={jobs}>Find Jobs</a>
            <a href="https://recruitintell.com/">RecruitIntell</a>
          </nav>
          <div className="flex flex-col items-start gap-1">
            <h3 className="mb-2 font-semibold">Contact</h3>
            <a href="tel:+919886724411">+91 98867 24411</a>
            <a href="mailto:info@careerpage.in">info@careerpage.in</a>
          </div>
          <div>
            <h3 className="mb-3 font-semibold">Address</h3>
            <address className="max-w-xs not-italic">Clayworks Create Campus, 11KM, Bannerghatta Rd, Omkar Nagar, Arekere, Bengaluru, Karnataka 560076</address>
          </div>
        </div>
      </div>
    </footer>
  );
}
