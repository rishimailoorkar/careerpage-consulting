import { useEffect, useId, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

// Paths follow the artwork in local scene coordinates. Each piece pivots at
// its joint, with overlap at the collar, cuff or sleeve to conceal the seam.
const scenes = {
  story: {
    x: 0, y: 0,
    parts: [
      ["adjust", "334px 915px", "M142 1278L193 936 365 779 414 750 468 625 602 574 658 635 627 711 597 735 553 797 456 869 478 889 274 1147Z"],
    ],
  },
  interview: {
    x: 0, y: 0,
    parts: [
      ["nod", "211px 260px", "M79 56L136 51 190 5H348L386 140 333 250 280 257 244 290 160 237 66 206Z"],
      ["gesture", "696px 390px", "M421 262L478 205 641 253 628 286 590 370 549 398 437 353Z"],
    ],
  },
  review: {
    x: -724, y: 0,
    parts: [
      ["read", "341px 233px", "M208 41L283 3H443L487 160 448 209 397 225 361 265 276 213 230 170Z"],
      ["paper", "141px 487px", "M117 481L139 397 196 349 208 281 413 300 369 410 355 501 150 504Z"],
    ],
  },
  handshake: {
    x: 0, y: -543,
    parts: [
      ["shake", "362px 278px", "M-10 8L255 126 391 109 537 119 735 7V379L560 430 328 444 61 399 -10 368Z"],
    ],
  },
  colleagues: {
    x: -724, y: -543,
    parts: [
      ["look", "296px 307px", "M168 167L225 56 378 9 449 78 460 229 395 273 347 293 299 340 211 308 140 235Z"],
      ["lift", "524px 289px", "M442 124L498 13 655 27 674 204 614 272 558 303 519 320 462 243Z"],
    ],
  },
};

export default function CharacterScene({scene, alt}: {scene: keyof typeof scenes; alt: string}) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(0);
  const {x, y, parts} = scenes[scene];
  const portrait = scene === "story";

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

  return <div ref={ref} className={"group relative isolate overflow-hidden " + (portrait ? "mx-auto w-full max-w-md rounded-2xl" : "rounded-xl")}>
    <svg role="img" aria-label={alt} className="block w-full" viewBox={portrait ? "0 0 1086 1448" : "2 1.5 720 540"}>
      <defs>
        <image id={id} x={x} y={y} width={portrait ? 1086 : 1448} height={portrait ? 1448 : 1086}
          href={portrait ? "/assets/story.jpg" : "/assets/recruitment.jpg"} preserveAspectRatio="none"/>
        {parts.map(([name,,path]) => <clipPath id={id+name} key={name}><path d={path}/></clipPath>)}
      </defs>
      <use href={'#'+id}/>
      {play > 0 && <g key={play}>
        {parts.map(([name,origin]) => <g key={name} className={'character-'+name} style={{transformOrigin:origin}}>
          <use href={'#'+id} clipPath={'url(#'+id+name+')'}/>
        </g>)}
      </g>}
    </svg>
    <button type="button" aria-label={'Replay animation: '+alt} onClick={()=>setPlay(n=>n+1)}
      className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-blue-950 transition-colors hover:bg-white hover:text-blue-600 motion-reduce:hidden">
      <RotateCcw size={17}/>
    </button>
  </div>;
}
