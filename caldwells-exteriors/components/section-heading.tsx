import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
  children,
  titleId,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  centered?: boolean;
  children?: ReactNode;
  titleId?: string;
}) {
  return (
    <div className={`section-heading${centered ? " section-heading-centered" : ""}`}>
      <span className="eyebrow"><span className="eyebrow-line" />{eyebrow}</span>
      <h2 id={titleId}>{title}</h2>
      {description && <p>{description}</p>}
      {children}
    </div>
  );
}
