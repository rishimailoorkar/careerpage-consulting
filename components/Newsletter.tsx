import { useState } from 'react';
import { Mail } from 'lucide-react';
import { Label } from './company';
import FloatingDotsCta from './ui/floating-dots-cta';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [draft, setDraft] = useState(false);
  return (
    <section className="career-panel newsletter-panel" aria-labelledby="newsletter-title">
      <Label>Careerpage newsletter</Label>
      <h2 id="newsletter-title">
        Get the next edition
        <br /> of our careers newsletter.
      </h2>
      <p>Enter your email, then send the draft to request a subscription.</p>
      <form
        className="panel-form"
        onSubmit={(event) => {
          event.preventDefault();
          const body = encodeURIComponent(
            'Please subscribe ' + email.trim() + ' to the Careerpage newsletter.',
          );
          setDraft(true);
          window.location.href =
            'mailto:info@careerpage.in?subject=Newsletter%20signup&body=' + body;
        }}
      >
        <label className="panel-field">
          <Mail aria-hidden="true" />
          <input
            type="email"
            required
            autoComplete="email"
            aria-label="Email address"
            placeholder="Your email address"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setDraft(false);
            }}
          />
        </label>
        <FloatingDotsCta type="submit" label="Subscribe" data-native-cursor="" />
      </form>
      {draft && (
        <small role="status">
          If your email app didn’t open, send your request to info@careerpage.in.
        </small>
      )}
    </section>
  );
}
