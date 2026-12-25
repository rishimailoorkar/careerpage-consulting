import { useEffect, useRef, useState } from "react";
import { Eye, Lightbulb, Maximize2, Pause, PenLine, Play, Star, X } from "lucide-react";

const tools = [
  {
    name: "AI-Assisted Writing",
    icon: PenLine,
    features: [
      ["Keyword optimization", "Get suggestions based on your target job title, industry and skills to improve compatibility with applicant tracking systems (ATS)."],
      ["Pre-written phrases", "Start with ready-to-use bullet points for Work Experience and Skills, then tailor them to your experience."],
    ],
  },
  {
    name: "Resume Tips and Guidance",
    icon: Lightbulb,
    features: [
      ["Built-in tips", "Get practical guidance as you write each section of your resume."],
      ["Resume examples", "See what strong resumes look like across different industries."],
      ["Error checks", "Catch spelling and formatting issues before you apply."],
    ],
  },
  {
    name: "Real-Time Preview",
    icon: Eye,
    features: [
      ["Instant updates", "See each change appear in your resume as you type."],
      ["Design switching", "Switch between designs to find the layout that best fits your experience."],
      ["Side-by-side view", "Compare your edits with the preview and make quick adjustments."],
    ],
  },
];

export function Demo({ index = 0, platform = false, expanded = false, suspended = false }: {
  index?: number;
  platform?: boolean;
  expanded?: boolean;
  suspended?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [playing, setPlaying] = useState(false);
  const path = (location.protocol === "file:" ? "./" : "/") + "assets/tools/" + (platform ? "recruitintell" : "card-" + (index + 1));
  const label = platform ? "RecruitIntell" : tools[index].name;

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
      poster={path + ".webp"} src={path + ".mp4"} preload="none" aria-label={label}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <button type="button" className="demo-control" aria-label={(playing ? "Pause " : "Play ") + label}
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
      <div className="grid gap-6 lg:grid-cols-3">
        {tools.map(({name, icon: Icon, features}, index) => (
          <article key={name} className="group grid overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-blue-300 focus-within:border-blue-400 sm:grid-cols-2 lg:block">
            <div className="relative isolate self-center overflow-hidden">
              <Demo index={index} suspended={selected !== null}/>
              <button type="button" className="absolute inset-0 w-full h-full focus-visible:outline-offset-[-4px]"
                aria-label={'Enlarge ' + name + ' preview'} aria-haspopup="dialog"
                onClick={() => { setSelected(index); dialog.current?.showModal(); }}/>
            </div>
            <div className="p-6 xl:p-7">
              <h3 className="flex items-center gap-3 text-xl font-semibold leading-tight tracking-tight text-slate-950">
                <Icon aria-hidden="true" className="shrink-0 text-blue-700" size={22} strokeWidth={1.7}/>
                {name}
              </h3>
              <dl className="mt-5 divide-y divide-slate-100 border-t border-slate-200">
                {features.map(([label, detail]) => (
                  <div key={label} className="py-4 last:pb-0">
                    <dt className="font-medium text-slate-900">{label}</dt>
                    <dd className="mt-1 text-[15px] leading-6 text-slate-600">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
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

        </div>}
      </dialog>
    </section>
  );
}
