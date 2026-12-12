"use client";

import { useEffect, useState } from "react";

type Link = { href: string; label: string; rel?: string; type?: string };
type FooterProps = {
  name: string;
  home: string;
  groups: readonly (readonly Link[])[];
  showBrand?: boolean;
  revealAtEnd?: boolean;
};

export function Footer({ name, home, groups, showBrand = false, revealAtEnd = false }: FooterProps) {
  const [revealIsArmed, setRevealIsArmed] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    if (!revealAtEnd) return;

    const revealAtScrollEnd = () => {
      const distanceToEnd = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      if (distanceToEnd <= 1) setIsRevealed(true);
    };

    const animationFrame = window.requestAnimationFrame(() => {
      setRevealIsArmed(true);
      revealAtScrollEnd();
    });
    window.addEventListener("scroll", revealAtScrollEnd, { passive: true });
    window.addEventListener("resize", revealAtScrollEnd);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", revealAtScrollEnd);
      window.removeEventListener("resize", revealAtScrollEnd);
    };
  }, [revealAtEnd]);

  const className = [
    "footer",
    revealAtEnd && "footer--end-reveal",
    revealIsArmed && "is-armed",
    isRevealed && "is-revealed",
  ].filter(Boolean).join(" ");

  return (
    <footer className={className}>
      {showBrand ? <a className="footer-brand" href={home}>{name}</a> : null}
      <nav className="footer-links" aria-label="Site">
        {groups.filter(group => group.length).map(group => {
          const links = group.map(({ label, ...props }) => <a key={label} {...props}>{label}</a>);
          return groups.length === 1 ? links : <span key={group[0].label} className="footer-link-group">{links}</span>;
        })}
      </nav>
    </footer>
  );
}
