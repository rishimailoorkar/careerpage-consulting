import { useRef, useState, type PointerEvent } from "react";
import { Star, ArrowUpRight, MessagesSquare, Scale, ShieldCheck, Users, RefreshCw, Sparkles } from "lucide-react";
import { Demo } from "./ui/career-tools";

const values = [
  { name: "Transparency", icon: MessagesSquare, lead: "Open communication builds trust.", text: "We share expectations early and keep candidates and employers informed throughout the hiring process." },
  { name: "Work-life balance", icon: Scale, lead: "Good work leaves room for life.", text: "We support our team’s well-being by making space for personal commitments alongside professional responsibilities." },
  { name: "Compliance", icon: ShieldCheck, lead: "Responsible recruitment at every step.", text: "We follow recruitment regulations to protect the interests of the people and organisations we work with." },
  { name: "Diversity & inclusion", icon: Users, lead: "Different perspectives shape better decisions.", text: "We listen to people with different experiences and backgrounds to understand what each candidate can bring to a team." }
];

export function Label({ children }: { children: string }) {
  return <div className="mb-4 inline-flex items-center gap-2 text-sm font-medium">
    <span className="grid h-6 w-6 place-items-center rounded border border-gray-300"><Star size={14} fill="black"/></span>{children}
  </div>;
}

export function AboutIntro() {
  return <section className="company-section grid gap-6 border-y border-gray-200 py-12 md:grid-cols-2 md:py-16">
    <div><Label>About us</Label><h2>About <span className="job-gradient">Careerpage</span></h2></div>
    <div className="self-center">
      <p className="text-lg leading-relaxed text-gray-600">Since 2010, our Bengaluru recruitment team has helped people find roles that fit their career goals and employers find the skills their teams need.</p>
      <a href="/about" className="mt-5 inline-flex items-center gap-2 font-medium text-blue-700 hover:underline">More about Careerpage <ArrowUpRight size={18}/></a>
    </div>
  </section>;
}

export function Values() {
  const [angle, setAngle] = useState(0);
  const drag = useRef<number | null>(null);
  const index = ((Math.round(angle / 90) % 4) + 4) % 4;
  const { name, icon: Icon, lead, text } = values[index];
  function choose(i: number) {
    setAngle(a => a + ((i * 90 - a) % 360 + 540) % 360 - 180);
  }
  function readAngle(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    return Math.hypot(x,y) < 10 ? null : Math.atan2(x,-y) * 180 / Math.PI;
  }
  return <section className="company-section">
    <Label>Our values</Label>
    <h2>What we <span className="job-gradient">believe in</span></h2>
    <div className="mt-10 grid items-center gap-10 rounded-3xl bg-slate-50 px-4 py-10 lg:grid-cols-2 lg:px-12 lg:py-16">
      <div>
        <div className="value-wheel">
          {values.map(({name, icon: Symbol},i) => <button type="button" key={name} aria-label={name} aria-pressed={index === i} onClick={() => choose(i)}>
            <Symbol size={22}/><span>{name}</span>
          </button>)}
          <div className="value-knob" role="slider" tabIndex={0} aria-label="Company value" aria-valuemin={1} aria-valuemax={4} aria-valuenow={index+1} aria-valuetext={name}
            onKeyDown={e => {
              const keys: Record<string,number> = {ArrowRight:index+1,ArrowUp:index+1,ArrowDown:index-1,ArrowLeft:index-1,Home:0,End:3};
              if (e.key in keys) {e.preventDefault(); choose(keys[e.key]);}
            }}
            onPointerDown={e => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = readAngle(e);
            }}
            onPointerMove={e => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const next = readAngle(e);
              if (next === null) return;
              if (drag.current !== null) {
                const delta = (next - drag.current + 540) % 360 - 180;
                setAngle(a => a + delta);
              }
              drag.current = next;
            }}
            onLostPointerCapture={() => {drag.current = null; setAngle(a => Math.round(a / 90) * 90);}}>
            <i style={{transform:'rotate('+angle+'deg)'}}/><RefreshCw size={24}/>Turn
          </div>
        </div>
        <p className="text-center text-sm text-slate-500">Drag the dial or select a value</p>
      </div>
      <div className="mx-auto w-full max-w-md" aria-live="polite">
        <div key={name} className="value-copy">
          <Icon className="mb-5 text-blue-700" size={34}/>
          <h3 className="text-3xl font-medium tracking-tight">{name}</h3>
          <p className="mt-4 text-lg font-medium">{lead}</p>
          <p className="mt-3 leading-relaxed text-slate-600">{text}</p>
        </div>
        <div className="flex gap-2">{values.map((v,i) => <button key={v.name} aria-label={'Show '+v.name} aria-pressed={index===i} className="py-4" onClick={()=>choose(i)}>
          <span className={'block h-1.5 rounded-full transition-all '+(index===i?'w-10 bg-blue-600':'w-4 bg-slate-300')}/>
        </button>)}</div>
      </div>
    </div>
  </section>;
}

export function Platform() {
  return <section className="company-section">
    <Label>Our Platform</Label>
    <h2>Our very own<br/><span className="job-gradient">Recruitment Management Solutions.</span></h2>
    <div className="mt-10 grid items-center gap-8 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-blue-200 p-5 md:grid-cols-[34%_1fr] lg:gap-14 lg:p-7">
      <div className="relative overflow-hidden rounded-lg"><Demo platform expanded/></div>
      <div className="max-w-2xl pb-3 md:pr-6">
        <h3 className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Sparkles size={24}/>RecruitIntell</h3>
        <p className="mt-5 leading-relaxed text-gray-700">Create job requisitions, post openings across platforms and track applications in one place. Manage candidates, coordinate interviews and guide new hires through onboarding.</p>
        <p className="mt-4 leading-relaxed text-gray-700">Remote teams can share the same hiring workflow and see where each candidate stands.</p>
        <a className="mt-7 inline-flex rounded-full bg-black px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700" href="https://recruitintell.com/">Explore Platform</a>
      </div>
    </div>
  </section>;
}
