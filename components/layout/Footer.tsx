import { Spotlight } from '@/components/ui/spotlight';
import { useState } from 'react';
import FloatingDotsCta from '@/components/ui/floating-dots-cta';

const home = 'https://careerpageconsulting.com/';
const jobs = home + 'jobs/';

const maps = 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Clayworks Create Campus, 11KM, Bannerghatta Rd, Arekere, Bengaluru 560076');
const shareUrl = encodeURIComponent(home);
const socials = [
  { file: 'meta.svg', label: 'Share on Facebook', href: 'https://www.facebook.com/sharer/sharer.php?u=' + shareUrl },
  { file: 'x.svg', label: 'Share on X', href: 'https://twitter.com/intent/tweet?url=' + shareUrl },
  { file: 'insta.svg', label: 'Copy link for Instagram', href: '' },
  { file: 'google.svg', label: 'Open office in Google Maps', href: maps },
];

function SocialLinks({ assets }: { assets: string }) {
  const [message, setMessage] = useState('');
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(home);
      setMessage('Link copied for Instagram');
    } catch {
      window.prompt('Copy the Careerpage link for Instagram', home);
    }
  }
  return (
    <div className="relative mt-6 flex gap-2" onBlur={() => setMessage('')} onMouseLeave={() => setMessage('')}>
      {socials.map(({label, href, file}) => {
        const icon = <img src={assets + '/' + file} alt="" width={44} height={44} />;
        return href ? (
          <a className="footer-social" key={label} aria-label={label} title={label} href={href} target="_blank" rel="noopener noreferrer">{icon}</a>
        ) : (
          <button className="footer-social" key={label} aria-label={label} title={label} type="button" onClick={copyLink}>{icon}</button>
        );
      })}
      <span role="status" className="absolute top-full mt-1 text-xs">{message}</span>
    </div>
  );
}

export default function Footer({ contact = false }: { contact?: boolean }) {
  const assets = window.location.protocol === 'file:' ? './assets' : '/assets';
  return (
    <footer className="career-footer relative isolate overflow-hidden text-left">
      <img
        className="footer-art"
        src={assets + '/footer-1600.webp'}
        srcSet={[800, 1600, 2400, 3200].map(width =>
          `${assets}/footer-${width}.webp ${width}w`
        ).join(', ')}
        sizes="100vw"
        width={1600}
        height={1442}
        loading="lazy"
        decoding="async"
        alt=""
      />
      <Spotlight size={200} />
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center text-gray-900">
          {contact ? <>
            <h2 className="text-3xl font-medium tracking-tight md:text-5xl">Talk to a recruiter</h2>
            <p className="mt-4 text-lg text-gray-700">Tell us about your next role or the person you’re looking to hire.</p>
            <a href="tel:+919886724411" className="job-gradient mt-7 inline-block whitespace-nowrap text-[clamp(1.6rem,7vw,5.5rem)] font-medium leading-tight tracking-tight hover:underline decoration-blue-600 underline-offset-8">+91 98867 24411</a>
          </> : <>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-tight">
            Your next<br /><span className="job-gradient">opportunity is waiting.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base sm:text-lg text-gray-700">
            Explore available roles and take a step towards the career you want.
          </p>
          <FloatingDotsCta className="mt-8" href={jobs} label="Explore Jobs" />
          </>}
        </div>
        <div className="footer-details grid gap-8 text-sm sm:text-base text-white">
          <div>
            <a className="inline-block transition-opacity hover:opacity-80" href={home}><img src={assets + '/careerpage-white.svg'} alt="CareerPage – Think Talent" className="w-48 lg:w-56" /></a>
            <SocialLinks assets={assets} />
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
            <address className="max-w-xs not-italic"><a href={maps} target="_blank" rel="noopener noreferrer">Clayworks Create Campus, 11KM, Bannerghatta Rd, Omkar Nagar, Arekere, Bengaluru, Karnataka 560076</a></address>
          </div>
        </div>
      </div>
    </footer>
  );
}

