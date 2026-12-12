type Link = {
    href: string;
    label: string;
    rel?: string;
    type?: string;
};
type FooterProps = {
    name: string;
    home: string;
    groups: readonly (readonly Link[])[];
    showBrand?: boolean;
    revealAtEnd?: boolean;
};
export declare function Footer({ name, home, groups, showBrand, revealAtEnd }: FooterProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=Footer.d.ts.map