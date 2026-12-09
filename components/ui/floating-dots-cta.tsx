import { ArrowRight } from "lucide-react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties } from "react";

type Props = { label?: string } & (
  | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
);

export default function FloatingDotsCta({ label = "Sign Up", className = "", ...props }: Props) {
  const classes = "fdc-button " + className;
  const contents = <>
    <span className="fdc-points" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} style={{ "--i": i, left: (4 + 10 * i) + "%" } as CSSProperties} />
      ))}
    </span>
    <span className="fdc-inner">{label}<ArrowRight className="fdc-icon" size={18} aria-hidden="true" /></span>
  </>;
  if (props.href !== undefined) return <a {...props} className={classes}>{contents}</a>;
  return <button type="button" {...props} className={classes}>{contents}</button>;
}
