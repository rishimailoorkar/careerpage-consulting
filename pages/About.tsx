import Newsletter from "@/components/Newsletter";
import Recruitment from "@/components/Recruitment";
import { useEffect } from "react";
import { CalendarDays } from "lucide-react";
import { AboutIntro, Values, Platform } from "@/components/company";

import Bengaluru from "@/components/Bengaluru";

export default function About() {
  useEffect(() => {
    const previous = document.title;
    document.title = "About | Careerpage Consulting";
    return () => { document.title = previous; };
  }, []);
  return <main className="mx-auto max-w-7xl px-6 pb-24 pt-16 md:pt-24">
    <header>
      <p className="mb-6 text-base font-medium text-blue-700">About Careerpage Consulting</p>
      <h1 className="text-[clamp(2.6rem,6.6vw,5.6rem)] font-medium leading-[1.06] tracking-[-0.05em]">Recruiting from Bengaluru<br/><span className="job-gradient">since 2010.</span></h1>
      <div className="mt-6"><Bengaluru/></div>
    </header>
    <AboutIntro full/>
    <Recruitment/>
    <Values/>
    <Platform/>
    <section className="mt-6 grid items-center gap-5 rounded-2xl bg-slate-50 p-7 md:grid-cols-[34%_1fr] lg:gap-14">
      <h2 className="flex items-center gap-3 text-2xl font-medium tracking-tight"><CalendarDays className="shrink-0 text-blue-700"/>Interview Scheduler</h2>
      <p className="leading-relaxed text-slate-600">Use the scheduler on its own or as part of the recruitment platform. It connects with existing systems and databases to help teams coordinate interviews.</p>
    </section>
    <Newsletter/>
  </main>;
}
