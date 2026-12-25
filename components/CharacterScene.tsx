import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

// The illustration stays intact. Only the overlaid ink and highlights animate.
// Coordinates use the original sheet so the eyes stay aligned at any size.
const scenes = {
  story: {
    box: "0 0 1086 1448",
    ink: <g className="ink-blink">
      <path fill="#a09ce9" d="M438 377L504 344 536 335 500 390 457 397Z"/>
      <path fill="#121341" d="M452 388L499 380 524 356 502 387 464 393Z"/>
    </g>,
  },
  interview: {
    box: "2 1.5 720 540",
    ink: <g className="ink-blink">
      <path fill="#a3a2eb" d="M260 148L304 131 318 146 301 159 270 158Z M332 127L349 110 351 131 338 136Z"/>
      <path fill="#101337" d="M261 150Q292 158 315 143Q294 163 261 150 M334 130L350 121 346 128Z"/>
    </g>,
  },
  review: {
    box: "726 1.5 720 540",
    ink: <>
      <path className="ink-glint" fill="#c4eaff" d="M1080 140L1095 142 1084 161 1079 160Z M1147 153L1159 154 1148 172 1138 171Z"/>
      <path className="ink-trace" fill="none" stroke="#3349aa" strokeWidth="4" pathLength="1" d="M977 389L1095 406"/>
    </>,
  },
  handshake: {
    box: "2 544.5 720 540",
    ink: <path className="ink-accent" stroke="#cbeaff" strokeLinecap="round" strokeWidth="6" fill="none"
      d="M354 667v-38 M310 674l-17-26 M399 674l17-26"/>,
  },
  colleagues: {
    box: "726 544.5 720 540",
    ink: <>
      <g className="ink-blink">
        <path fill="#9999e7" d="M1014 664L1055 655 1075 667 1074 680 1036 678Z M1098 674L1111 672 1123 684 1108 691Z"/>
        <path fill="#0e1134" d="M1015 663Q1043 677 1073 675Q1044 684 1015 663 M1101 678L1122 684 1110 686Z"/>
      </g>
      <path className="ink-glint" fill="#d5f1ff" d="M1260 665L1273 665 1259 688 1254 681Z M1316 670L1327 670 1315 691 1309 685Z"/>
    </>,
  },
};

export default function CharacterScene({scene, alt}: {scene: keyof typeof scenes; alt: string}) {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(0);
  const portrait = scene === "story";
  const {box, ink} = scenes[scene];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .35) {
        setPlay(1);
        observer.disconnect();
      }
    }, {threshold: .35});
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={"relative isolate overflow-hidden " + (portrait ? "mx-auto w-full max-w-md rounded-2xl" : "rounded-xl")}>
    <svg role="img" aria-label={alt} className="block w-full" viewBox={box}>
      <image width={portrait ? 1086 : 1448} height={portrait ? 1448 : 1086}
        href={portrait ? "/assets/story.jpg" : "/assets/recruitment.jpg"} preserveAspectRatio="none"/>
      {play > 0 && <g key={play} className="scene-ink">{ink}</g>}
    </svg>
    <button type="button" aria-label={'Replay animation: '+alt} onClick={()=>setPlay(n=>n+1)}
      className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-blue-950 transition-colors hover:bg-white hover:text-blue-600 motion-reduce:hidden">
      <RotateCcw size={17}/>
    </button>
  </div>;
}
