import { ArrowUpRight, Mail } from "lucide-react";

const subject = encodeURIComponent("Careerpage newsletter signup");
const body = encodeURIComponent("Please subscribe me to the Careerpage newsletter at the email address I’m sending this from.");

export default function Newsletter() {
  return <section aria-labelledby="newsletter-title" className="company-section grid items-center gap-7 border-y border-slate-200 py-12 md:grid-cols-[1fr_auto] md:gap-12 md:py-16">
    <div>
      <p className="mb-4 flex items-center gap-2 text-sm font-medium"><Mail size={18}/>Careerpage newsletter</p>
      <h2 id="newsletter-title">New roles, <span className="job-gradient">in your inbox.</span></h2>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">Get job openings, resume tips and interview advice from our recruiters.</p>
    </div>
    <div className="max-w-xs">
      <a href={"mailto:info@careerpage.in?subject=" + subject + "&body=" + body}
        className="group inline-flex items-center gap-4 rounded-full bg-black px-7 py-3 text-white transition-colors hover:bg-blue-700">
        Subscribe by email <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/>
      </a>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">Send the draft to info@careerpage.in from the address you’d like to subscribe.</p>
    </div>
  </section>;
}
