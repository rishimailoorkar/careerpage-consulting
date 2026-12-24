import { useEffect, useRef, useState } from "react";
import { Eye, Lightbulb, Maximize2, Pause, PenLine, Play, Star, X } from "lucide-react";

const tools = [
  {
    name: "AI Assisted Writing",
    icon: PenLine,
    description: "Improve your writing with relevant keywords and ready-to-use phrases tailored to your experience.",
  },
  {
    name: "Resume Tips and Guidance",
    icon: Lightbulb,
    description: "Follow practical tips, examples and checks to build a clear, professional resume.",
  },
  {
    name: "Real Time Preview",
    icon: Eye,
    description: "See your changes as you type and compare layouts before choosing your resume design.",
  },
];

function Demo({ index, expanded = false, suspended = false }: {
  index: number;
  expanded?: boolean;
  suspended?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [playing, setPlaying] = useState(false);
  const path = (location.protocol === "file:" ? "./" : "/") + "assets/tools/card-" + (index + 1);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const clip = video.current!;
    let inView = false;
    function sync() {
      if (paused || suspended || !inView || document.hidden) clip.pause();
      else clip.play().catch(() => setPlaying(false));
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { threshold: 0.1 });
    observer.observe(clip);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      clip.pause();
    };
  }, [paused, suspended]);

  return <>
    <video ref={video} className="block w-full aspect-square object-contain" muted loop playsInline
      poster={path + ".webp"} src={path + ".mp4"} preload="none" aria-label={tools[index].name}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <button type="button" className="demo-control" aria-label={(playing ? "Pause " : "Play ") + tools[index].name}
      onClick={() => {
        setPaused(playing);
        if (playing) video.current?.pause();
        else video.current?.play().catch(() => setPlaying(false));
      }}>
      {playing ? <Pause size={16}/> : <Play size={16}/>}
    </button>
    {!expanded && <Maximize2 className="demo-expand" aria-hidden="true" size={20}/>}
  </>;
}

export default function CareerTools() {
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <section aria-labelledby="tools-heading" className="mt-20 md:mt-28 text-left">
      <div className="inline-flex items-center gap-2 text-sm font-medium">
        <span className="w-6 h-6 grid place-items-center border border-gray-300 rounded"><Star size={14} fill="black"/></span>
        Career Tools
      </div>
      <h2 id="tools-heading" className="mt-4 mb-10 md:mb-16 text-4xl md:text-5xl lg:text-6xl font-medium tracking-tight leading-tight">
        A better resume<br/><span className="job-gradient">Stronger first impression.</span>
      </h2>
      <div className="grid md:grid-cols-3 gap-y-10 gap-x-6 lg:gap-x-8">
        {tools.map(({name, icon: Icon, description}, index) => (
          <article key={name} className="group">
            <div className="relative isolate overflow-hidden rounded-sm motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1">
              <Demo index={index} suspended={selected !== null}/>
              <button type="button" className="absolute inset-0 w-full h-full focus-visible:outline-offset-[-4px]"
                aria-label={'Enlarge ' + name + ' preview'} aria-haspopup="dialog"
                onClick={() => { setSelected(index); dialog.current?.showModal(); }}/>
            </div>
            <h3 className="mt-5 flex gap-3 items-center text-lg font-medium tracking-tight">
              <Icon aria-hidden="true" className="shrink-0 text-slate-700" size={21} strokeWidth={1.6}/>{name}
            </h3>
            <p className="mt-3 leading-relaxed text-gray-600">{description}</p>
          </article>
        ))}
      </div>
      <dialog ref={dialog} aria-labelledby="tool-name" className="tool-dialog" onClose={() => setSelected(null)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        {selected !== null && <div className="bg-white">
          <div className="flex items-center justify-between gap-2 px-5 py-3">
            <h3 className="font-semibold" id="tool-name">{tools[selected].name}</h3>
            <button type="button" className="p-2 rounded-full hover:bg-gray-100" aria-label="Close preview" onClick={() => dialog.current?.close()}><X size={20}/></button>
          </div>
          <div className="relative"><Demo index={selected} expanded/></div>
          <div className="p-5 flex justify-center">
            <a className="rounded-full bg-black text-white px-6 py-3 hover:bg-blue-700" href="https://resume.careerpageconsulting.com/" target="_blank" rel="noopener noreferrer">Build Resume</a>
          </div>
        </div>}
      </dialog>
    </section>
  );
}
