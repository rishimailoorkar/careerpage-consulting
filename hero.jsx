import FloatingDotsCta from "@/components/ui/floating-dots-cta";
import Footer from "@/components/layout/Footer";
import { Spotlight } from "@/components/ui/spotlight";
import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Star, Search, ClipboardCheck, CalendarCheck, FileCheck2, X, Menu, Landmark, Factory, ChartNoAxesCombined, Laptop, ChefHat, ShoppingCart} from 'lucide-react';

const jobs = 'https://careerpageconsulting.com/jobs/';
const links = [['Home','https://careerpageconsulting.com/'],['Find Jobs',jobs],['Build Resume','https://resume.careerpageconsulting.com/'],['About','https://careerpageconsulting.com/about/']];
const industries = [
  [Landmark, 'Banking, Financial Services and Fintech'],
  [Factory, 'Engineering and Manufacturing'],
  [ChartNoAxesCombined, 'KPO, Research and Data Analytics'],
  [Laptop, 'Technology and Consulting'],
  [ChefHat, 'Food Services, Hospitality, and Culinary Arts'],
  [ShoppingCart, 'Retail and Fast-Moving Consumer Goods']
];
const stages = [
  ['Source', Search, 'Talent sourcing', 'Profiles shortlisted', 128, 136, '#1769ca'],
  ['Screen', ClipboardCheck, 'Candidate screening', 'Candidates screened', 84, 96, '#0e8290'],
  ['Interview', CalendarCheck, 'Interview progress', 'Interviews completed', 48, 52, '#d56618'],
  ['Hire', FileCheck2, 'Offer management', 'Offers closed', 12, 52, '#149451']
];
const delay = seconds => ({opacity:0,animationDelay:seconds+'s'});
const pill = 'inline-flex items-center justify-center rounded-full bg-black text-white font-medium transition-colors hover:bg-gray-800';
function Navigation() {
  const [open,setOpen] = useState(false);
  const items = links.map(([label,url])=><a className="text-sm text-gray-700 hover:text-black" key={label} href={url}>{label}</a>);
  return <header style={delay(.1)} className="animate-fade-in-up relative z-10 max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-2">
    <a href={links[0][1]} className="inline-flex items-center gap-2 font-semibold text-lg tracking-tight"><img src="./assets/careerpage.svg" className="w-36 lg:w-44" alt="CareerPage Consulting" /></a>
    <nav aria-label="Primary" className="hidden md:flex gap-8">{items}</nav>
    <div className="flex items-center gap-4 sm:gap-6"><a className="hidden sm:inline text-sm" href="https://resume.careerpageconsulting.com/login">Login</a><a className={pill+' recruit-gradient px-4 py-2.5 text-sm'} href="https://recruitintell.com/">RecruitIntell</a>
    <button className="md:hidden" aria-controls="mobile-nav" aria-expanded={open} aria-label="Navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
    {open && <nav id="mobile-nav" aria-label="Mobile" className="md:hidden absolute top-full inset-x-4 p-5 grid gap-4 bg-white rounded-xl shadow-lg">{items}<a href="https://resume.careerpageconsulting.com/login">Login</a></nav>}
  </header>;
}
function Pipeline({active, close}) {
  const [stage, Icon, title, metric, count, total, color] = stages[active];
  const percent = Math.round(count / total * 100);
  const remaining = total - count;
  return <div className="absolute inset-0 animate-fade-in-overlay">
    <article aria-label={title} className="animate-slide-up-overlay absolute left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-[410px] rounded-2xl bg-white/95 shadow-lg p-5 sm:p-7 text-left text-slate-900">
      <div className="flex items-center gap-3">
        <Icon size={23} color={color} className="shrink-0"/>
        <h2 className="flex-1 text-lg font-semibold tracking-tight">{title}</h2>
        <button aria-label="Dismiss preview" onClick={close}><X size={18} className="text-gray-500"/></button>
      </div>
      <div className="my-6 flex items-center justify-between gap-3">
        <div>
          <strong className="text-4xl font-semibold tracking-tight">{count}</strong>
          <span className="text-gray-500"> / {total}</span>
          <p className="text-sm text-gray-600 mt-1">{metric}</p>
        </div>
        {stage === 'Screen' ? <div className="rounded-full p-2" style={{background:'conic-gradient('+color+' '+percent+'%, #e5e7eb 0)'}}>
          <span className="grid place-items-center bg-white rounded-full w-14 h-14 font-semibold">{percent}%</span>
        </div> : <strong style={{color}} className="text-2xl">{percent}%</strong>}
      </div>
      <div>
        {stage === 'Source' && <div className="h-3 rounded-full bg-gray-200 overflow-hidden"><div className="h-full rounded-full" style={{width:percent+'%', background:color}}/></div>}
        {stage === 'Screen' && <div className="flex justify-between text-sm"><span>Candidates to screen</span><span>{remaining} remaining</span></div>}
        {stage === 'Interview' && <div className="grid gap-1" style={{gridTemplateColumns:'repeat(13,1fr)'}}>
          {Array.from({length:total},(_,i)=><span key={i} className="h-2.5 rounded-sm" style={{background:i<count?color:'#e5e7eb'}}/>)}
        </div>}
        {stage === 'Hire' && <div className="flex gap-1">
          {Array.from({length:total},(_,i)=><span key={i} className="h-7 flex-1 rounded-sm" style={{background:i<count?color:'#e5e7eb'}}/>)}
        </div>}
      </div>
      <div className="flex justify-between gap-2 mt-5 pt-4 border-t text-sm text-gray-600">
        <span>{{Source:'Outside shortlist', Screen:'Screening progress', Interview:'Interviews remaining', Hire:'Open offers'}[stage]}</span>
        <strong className="text-slate-900">{stage === 'Screen' ? count+' of '+total : remaining}</strong>
      </div>
    </article>
  </div>;
}
function Hero() {
  const [active,setActive]=useState(2);
  const [visible,setVisible]=useState(true);
  const [focused,setFocused]=useState(false);
  const [hovered,setHovered]=useState(false);
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const video=useRef(null);
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(media.matches);
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    if(reduced) video.current.pause(); else video.current.play().catch(()=>{});
  },[reduced]);
  useEffect(()=>{
    if(reduced||focused||hovered||!visible) return;
    const timer=setInterval(()=>setActive(i=>(i+1)%stages.length),4000);
    return ()=>clearInterval(timer);
  },[active,reduced,focused,hovered,visible]);
  function select(i){setActive(i);setVisible(true)}
  return <><Spotlight/><Navigation/><main className="max-w-7xl mx-auto px-6 pt-16 md:pt-24 pb-32 text-center">
    <div style={delay(.2)} className="animate-fade-in-up inline-flex items-center gap-2 mb-8 text-sm font-medium"><span className="w-6 h-6 rounded border border-gray-300 grid place-items-center"><Star size={14} fill="black"/></span>Careers &amp; Recruitment</div>
    <h1 style={delay(.3)} className="animate-fade-in-up text-5xl sm:text-6xl md:text-7xl lg:text-[80px] font-normal leading-[1.1] tracking-tight mb-5">Build a better resume.<br/><span className="job-gradient">Find your next job.</span></h1>
    <p style={delay(.4)} className="animate-fade-in-up text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">Career opportunities, AI-assisted resume building and recruitment solutions.</p>
    <FloatingDotsCta data-native-cursor="" style={delay(.5)} className="animate-fade-in-up mb-12" href={jobs} label="Explore Jobs" />
    <div><div role="group" aria-label="Hiring pipeline stages" style={delay(.6)} onFocus={()=>setFocused(true)} onBlur={e=>setFocused(e.currentTarget.contains(e.relatedTarget))} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} className="animate-fade-in-up inline-grid grid-cols-2 md:inline-flex items-center bg-gray-100 rounded-lg p-1 mb-7">
    {stages.map(([name,Icon],i)=><React.Fragment key={name}>{i>0&&<span aria-hidden="true" className="hidden md:block w-px h-5 bg-gray-300"/>}<button aria-pressed={active===i} onClick={()=>select(i)} className={'flex items-center justify-center gap-2 px-5 py-2 rounded-md text-sm '+(active===i?'bg-white text-black shadow-sm':'text-gray-600')}><Icon size={17}/>{name}</button></React.Fragment>)}</div></div>
    <section aria-label="Hiring pipeline preview" style={delay(.7)} className="animate-fade-in-up relative rounded-3xl overflow-hidden h-[400px] md:h-[500px]"><video ref={video} src="stellar-hero.mp4" autoPlay={!reduced} loop muted playsInline className="w-full h-full object-cover" aria-hidden="true"/>{visible&&<Pipeline key={active} active={active} close={()=>setVisible(false)}/>}</section>
    <section aria-labelledby="industries-heading" style={delay(.8)} className="animate-fade-in-up mt-16 md:mt-24">
      <h2 id="industries-heading" className="mb-8 text-3xl font-medium tracking-tight md:text-4xl">INDUSTRIES that we serve</h2>
      <ul className="grid gap-x-8 text-left sm:grid-cols-2 lg:grid-cols-3">
        {industries.map(([Icon, name]) => (
          <li key={name} className="flex items-center gap-4 border-t border-gray-200 py-5">
            <Icon aria-hidden="true" size={26} strokeWidth={1.7} className="shrink-0 text-blue-700" />
            <span className="font-medium leading-snug text-gray-800">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  </main><Footer/></>;
}
createRoot(document.getElementById('root')).render(<Hero/>);










