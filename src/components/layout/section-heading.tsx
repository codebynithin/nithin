import type { ReactNode } from 'react';

interface SectionHeadingProps {
  id: string;
  label: string;
  title: string;
  action?: ReactNode;
}

export function SectionHeading({ id, label, title, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{label}</p>
        <h2 id={id} className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
