import FloatingDotsCta from "./ui/floating-dots-cta";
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

export function AboutIntro({ full = false }: {full?: boolean}) {
  return <section className={full ? "company-section grid items-center gap-8 lg:grid-cols-2 lg:gap-16" : "company-section grid gap-8 border-b border-slate-200 pb-16 lg:grid-cols-2 lg:gap-16"}>
    {full ? <img src="/assets/story.jpg" alt="Illustration of a professional adjusting his tie" className="mx-auto aspect-[3/4] w-full max-w-md rounded-2xl"/> : <div>
      <Label>About Careerpage</Label>
      <h2>Based in Bengaluru.<br/><span className="job-gradient">Hiring since 2010.</span></h2>
    </div>}
    <div className={"space-y-5 text-lg leading-relaxed text-slate-600" + (full ? "" : " lg:pt-10")}>
      {full && <h2 className="text-black">Our story</h2>}
      <p>At Careerpage Consulting, we help people find their next role and employers build teams across financial services, engineering, technology and more.</p>
      <p>We start by listening. For candidates, that means understanding which skills you want to use and where you want to grow. For employers, we get to know the team and what the new hire will do day to day.</p>
      <p>Our recruiters stay involved from the first conversation through interviews and onboarding.</p>
      {!full && <a href="/about" className="group inline-flex items-center gap-2 text-base font-medium text-blue-700 hover:underline">More about Careerpage <ArrowUpRight className="transition-transform group-hover:translate-x-1" size={18}/></a>}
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
          {values.map(({name},i) => <button type="button" key={name} aria-label={(i+1)+' '+name} aria-pressed={index === i} onClick={() => choose(i)}>
            {i+1}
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
          <div className="mb-5 flex items-center gap-3 text-sm font-medium text-blue-700"><Icon size={26}/>Value {index+1} of 4</div>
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
      <div className="relative overflow-hidden rounded-lg"><Demo platform/></div>
      <div className="max-w-2xl pb-3 md:pr-6">
        <h3 className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Sparkles size={24}/>RecruitIntell</h3>
        <p className="mt-5 leading-relaxed text-gray-700">Create job requisitions, post openings across platforms and track applications in one place. Manage candidates, coordinate interviews and guide new hires through onboarding.</p>
        <p className="mt-4 leading-relaxed text-gray-700">Remote teams can share the same hiring workflow and see where each candidate stands.</p>
        <FloatingDotsCta data-native-cursor="" className="mt-7" href="https://recruitintell.com/" label="Explore Platform"/>
      </div>
    </div>
  </section>;
}
