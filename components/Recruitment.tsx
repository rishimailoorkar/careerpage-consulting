import CharacterScene from "./CharacterScene";
import { Label } from "./company";

const steps = [
  ["Needs Assessment", "We ask the hiring manager what the new hire will do, which skills matter most and when the team needs them.", "interview", "A recruiter listening during an interview"],
  ["Targeted Search & Analysis", "We look for relevant experience in the industry and speak with candidates about what they want from their next role.", "review", "A recruiter reviewing a resume"],
  ["Timely Delivery of Solutions", "We agree on a timeline for the shortlist, coordinate interviews and follow up with both sides through onboarding.", "handshake", "Two professionals shaking hands"],
] as const;

const approach = [
  ["Clients as Strategic Partners", "We work with a small group of clients so we can get to know each organisation. Before a search, we discuss the team’s culture, its hiring goals and what’s changing in its industry."],
  ["Candidate Development", "We ask candidates which skills they want to develop and what would make a move worthwhile. We compare those goals with the day-to-day work and growth opportunities the employer can offer."],
  ["Focused Team with Clear Vision", "Our small team brings recruiters with different industry backgrounds together on each search. When a brief changes, we can revisit the shortlist with the hiring manager and adjust the search quickly."],
];

export default function Recruitment() {
  return <>
    <section className="company-section">
      <Label>Analysis</Label>
      <h2>Our <span className="job-gradient">Process</span></h2>
      <ol className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
        {steps.map(([title, text, scene, alt]) => <li key={title}>
          <CharacterScene scene={scene} alt={alt}/>
          <h3 className="mb-3 mt-6 text-2xl font-medium tracking-tight">{title}</h3>
          <p className="leading-relaxed text-slate-600">{text}</p>
        </li>)}
      </ol>
    </section>
    <section className="company-section grid items-start gap-10 lg:grid-cols-[40%_1fr] lg:gap-20">
      <div>
        <h2>Our <span className="job-gradient">Approach</span></h2>
        <div className="mt-8"><CharacterScene scene="colleagues" alt="Two colleagues looking ahead"/></div>
      </div>
      <div>{approach.map(([title,text]) => <article key={title} className="border-t border-slate-200 py-6 last:pb-0">
        <h3 className="text-2xl font-medium tracking-tight">{title}</h3>
        <p className="mt-3 leading-relaxed text-slate-600">{text}</p>
      </article>)}</div>
    </section>
  </>;
}
