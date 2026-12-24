import { useEffect, useRef, useState } from "react";
import FloatingDotsCta from "./floating-dots-cta";
import { Star, ShoppingCart, Pause, Play, X } from "lucide-react";

const industries = [
  { id: "finance", name: "Banking, Financial Services and Fintech",
    detail: "Credit analysts assess lending risk, compliance teams investigate transactions, and product teams build digital payment services." },
  { id: "manufacturing", name: "Engineering and Manufacturing",
    detail: "Production engineers plan assembly lines, quality teams test finished goods, and maintenance specialists keep equipment running." },
  { id: "analytics", name: "KPO, Research and Data Analytics",
    detail: "Research analysts investigate markets and competitors. Data analysts turn raw figures into reports that guide business decisions." },
  { id: "retail", name: "Retail and Fast-Moving Consumer Goods",
    detail: "Buyers select products, supply planners keep shelves stocked, and store teams help customers find what they need." },
  { id: "technology", name: "Technology and Consulting",
    detail: "Software teams build and support digital products. Consultants work with clients to understand their processes and put new systems into use." },
  { id: "food", name: "Food Services, Hospitality, and Culinary Arts",
    detail: "Chefs develop menus, kitchen teams manage food preparation and safety, and hospitality teams take care of guests from arrival to departure." }
];

const assets = location.protocol === "file:" ? "./assets/industries/" : "/assets/industries/";

export default function Industries() {
  const strip = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(industries[0]);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || open) return;
    const row = strip.current!;
    let frame = 0;
    let last = 0;
    let offset = row.scrollLeft;
    let visible = false;
    let interacting = false;
    function advance(time: number) {
      if (!visible) return;
      const elapsed = Math.min(time - last, 50);
      last = time;
      if (interacting || row.matches(":focus-within") || (matchMedia("(hover: hover)").matches && row.matches(":hover"))) {
        offset = row.scrollLeft;
      } else {
        const cycle = row.scrollWidth / 2;
        if (Math.abs(row.scrollLeft - offset) > 1) offset = row.scrollLeft;
        offset = (offset + elapsed * .036) % cycle;
        row.scrollLeft = offset;
      }
      frame = requestAnimationFrame(advance);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(advance);
    });
    observer.observe(row);
    const hold = () => { interacting = true; };
    const release = () => { interacting = false; };
    row.addEventListener("touchstart", hold, { passive: true });
    row.addEventListener("touchend", release);
    row.addEventListener("touchcancel", release);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      row.removeEventListener("touchstart", hold);
      row.removeEventListener("touchend", release);
      row.removeEventListener("touchcancel", release);
    };
  }, [paused, open]);

  function artwork(id: string) {
    return <>
      <img src={assets + id + ".svg"} alt="" width="144" height="186" draggable={false} />
      {id === "retail" && <ShoppingCart aria-hidden="true" className="absolute text-white w-1/4 h-auto" />}
    </>;
  }

  return <section aria-labelledby="industries-heading" className="mt-20 md:mt-28 text-left">
    <div className="inline-flex items-center gap-2 text-sm font-medium">
      <span className="w-6 h-6 grid place-items-center border border-gray-300 rounded"><Star size={14} fill="black"/></span>
      Explore by role
    </div>
    <div className="flex items-end justify-between gap-3 mt-4 mb-10 md:mb-16">
      <h2 id="industries-heading" className="text-4xl md:text-5xl lg:text-6xl font-medium tracking-tight leading-tight">
        Opportunity Looks Different<br/><span className="job-gradient">For Everyone</span>
      </h2>
      <button type="button" className="rounded-full border border-gray-300 p-3 hover:bg-gray-100" aria-label={paused ? "Play industry carousel" : "Pause industry carousel"} onClick={() => setPaused(!paused)}>
        {paused ? <Play size={18}/> : <Pause size={18}/>}
      </button>
    </div>
    <div className="industry-strip" ref={strip}>
      {[0,1].map(copy => <div key={copy} className="industry-run" aria-hidden={copy === 1}>
        {industries.map(item => <button key={item.id} type="button" className="industry-tile" aria-label={item.name} aria-haspopup="dialog" tabIndex={copy ? -1 : 0}
          onClick={event => {
            if (!event.currentTarget.matches(":focus-visible")) event.currentTarget.blur();
            setSelected(item);
            setOpen(true);
            dialog.current?.showModal();
          }}>
          {artwork(item.id)}
          <span className="industry-caption">{item.name}</span>
        </button>)}
      </div>)}
    </div>
    <dialog ref={dialog} aria-labelledby="industry-title" className="industry-dialog" onClose={() => setOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="industry-detail">
        <div className="industry-cover">{artwork(selected.id)}</div>
        <button type="button" aria-label="Close industry details" className="absolute right-4 top-4 rounded-full bg-gray-100 p-2 text-gray-700 transition-colors hover:bg-gray-200" onClick={() => dialog.current?.close()}><X size={20}/></button>
        <div className="industry-copy">
          <h3 id="industry-title" className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">{selected.name}</h3>
          <p className="mt-4 leading-relaxed text-gray-600">{selected.detail}</p>
          <FloatingDotsCta className="mt-6" href="https://careerpageconsulting.com/jobs/" label="Explore Jobs" />
        </div>
      </div>
    </dialog>
  </section>;
}
