import { useEffect } from "react";
import { ArrowUpRight, Phone } from "lucide-react";
import { Label, Values, Platform } from "@/components/company";

const process = [
  ["Understand the role", "We discuss the responsibilities, skills and working environment with the hiring team."],
  ["Search and assess", "We identify candidates in the relevant sector and compare their experience and career goals with the role."],
  ["Coordinate hiring", "We help employers move from a shortlist to interviews and onboarding within their hiring timeline."]
];

export default function About() {
  useEffect(() => {
    const previous = document.title;
    document.title = "About | Careerpage Consulting";
    return () => { document.title = previous; };
  }, []);
  return <main className="mx-auto max-w-7xl px-6 pb-24 pt-16 md:pt-24">
    <Label>About us</Label>
    <h1 className="text-5xl font-medium tracking-tight md:text-7xl">Careerpage <span className="job-gradient">Consulting</span></h1>
    <p className="mt-7 max-w-3xl text-xl leading-relaxed text-slate-600">We’re a recruitment firm based in Bengaluru. Since 2010, our team has connected candidates and employers across financial services, engineering, technology and other sectors.</p>
    <div className="mt-8 flex flex-wrap items-center gap-6">
      <a href="/jobs" className="inline-flex items-center gap-3 rounded-full bg-black px-6 py-3 text-white hover:bg-blue-700">Explore Jobs <ArrowUpRight size={18}/></a>
      <a href="tel:+919886724411" className="inline-flex items-center gap-2 text-blue-700 hover:underline"><Phone size={18}/>+91 98867 24411</a>
    </div>
    <section className="company-section">
      <h2>How we <span className="job-gradient">work</span></h2>
      <p className="mt-5 max-w-3xl text-lg text-slate-600">Our small team works closely with a select group of clients. We learn how each organisation operates and what candidates want from their next move.</p>
      <ol className="mt-10 grid gap-8 md:grid-cols-3">{process.map(([title,body],i)=>
        <li key={title} className="border-t border-slate-200 pt-5">
          <span className="text-sm font-semibold text-blue-700">0{i+1}</span>
          <h3 className="mb-3 mt-4 text-2xl font-medium tracking-tight">{title}</h3>
          <p className="leading-relaxed text-gray-600">{body}</p>
        </li>)}</ol>
    </section>
    <Values/>
    <Platform/>
    <section className="mt-10 grid gap-5 border-t border-slate-200 pt-8 md:grid-cols-2">
      <h2 className="text-3xl font-medium tracking-tight">Interview Scheduler</h2>
      <p className="leading-relaxed text-slate-600">Use the scheduler on its own or as part of the recruitment platform. It connects with existing systems and databases to help teams coordinate interviews.</p>
    </section>
  </main>;
}
