"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
export function Footer({ name, home, groups, showBrand = false, revealAtEnd = false }) {
    const [revealIsArmed, setRevealIsArmed] = useState(false);
    const [isRevealed, setIsRevealed] = useState(false);
    useEffect(() => {
        if (!revealAtEnd)
            return;
        const revealAtScrollEnd = () => {
            const distanceToEnd = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
            if (distanceToEnd <= 1)
                setIsRevealed(true);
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
    return (_jsxs("footer", { className: className, children: [showBrand ? _jsx("a", { className: "footer-brand", href: home, children: name }) : null, _jsx("nav", { className: "footer-links", "aria-label": "Site", children: groups.filter(group => group.length).map(group => {
                    const links = group.map(({ label, ...props }) => _jsx("a", { ...props, children: label }, label));
                    return groups.length === 1 ? links : _jsx("span", { className: "footer-link-group", children: links }, group[0].label);
                }) })] }));
}
//# sourceMappingURL=Footer.js.map