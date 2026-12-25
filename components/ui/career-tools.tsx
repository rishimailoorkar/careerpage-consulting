import { useEffect, useRef, useState } from "react";
import { Eye, Lightbulb, Pause, PenLine, Play, Star } from "lucide-react";

const tools = [
  {
    name: "AI-Assisted Writing",
    icon: PenLine,
    description: "Improve your writing with relevant keywords and ready-to-use phrases tailored to your experience.",
  },
  {
    name: "Resume Tips and Guidance",
    icon: Lightbulb,
    description: "Follow practical tips, examples and checks to build a clear, professional resume.",
  },
  {
    name: "Real-Time Preview",
    icon: Eye,
    description: "See edits instantly, switch designs and compare your resume side by side as you work.",
  },
];

export function Demo({ index = 0, platform = false, }: {
  index?: number;
  platform?: boolean;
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
      if (paused || !inView || document.hidden) clip.pause();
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
  }, [paused]);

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
  </>;
}

export default function CareerTools() {
  return (
    <section aria-labelledby="tools-heading" className="mt-20 md:mt-28 text-left">
      <div className="inline-flex items-center gap-2 text-sm font-medium">
        <span className="w-6 h-6 grid place-items-center border border-gray-300 rounded"><Star size={14} fill="black"/></span>
        Career Tools
      </div>
      <h2 id="tools-heading" className="mt-4 mb-10 md:mb-16 text-4xl md:text-5xl lg:text-6xl font-medium tracking-tight leading-tight">
        A better resume<br/><span className="job-gradient">Stronger first impression.</span>
      </h2>
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-3">
        {tools.map(({name, icon: Icon, description}, index) => (
          <article key={name}>
            <div className="relative isolate"><Demo index={index}/></div>
            <h3 className="mt-6 flex items-center gap-2 text-lg font-medium tracking-tight">
              <Icon aria-hidden="true" className="shrink-0" size={21} strokeWidth={1.5}/>
              {name}
            </h3>
            <p className="mt-3 text-[15px] leading-6 text-gray-600">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
