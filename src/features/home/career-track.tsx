import { experience } from '@/content/profile';

const firstYear = Math.min(...experience.map((item) => item.start));
const lastYear = __BUILD_YEAR__;
const span = lastYear - firstYear;

/** Proportional career timeline. Bars are decorative; the text carries the information. */
export function CareerTrack() {
  return (
    <ol className="mt-10 grid gap-3">
      {experience.map((item) => {
        const end = item.end ?? lastYear;
        const left = ((item.start - firstYear) / span) * 100;
        const width = Math.max(((end - item.start) / span) * 100, 2);
        return (
          <li
            key={item.id}
            className="grid gap-2 sm:grid-cols-[16rem_1fr] sm:items-center sm:gap-6"
          >
            <div>
              <p className="font-medium">{item.role}</p>
              <p className="text-sm text-muted-foreground">
                {item.company} · {item.period}
              </p>
            </div>
            <div aria-hidden="true" className="relative h-2 rounded-full bg-surface-elevated">
              <span
                className={
                  item.end === null
                    ? 'absolute inset-y-0 rounded-full bg-accent'
                    : 'absolute inset-y-0 rounded-full bg-border-strong'
                }
                style={{ left: `${left}%`, width: `${width}%` }}
              />
            </div>
          </li>
        );
      })}
      <li
        aria-hidden="true"
        className="hidden font-mono text-xs text-muted-foreground sm:grid sm:grid-cols-[16rem_1fr] sm:gap-6"
      >
        <span />
        <span className="flex justify-between">
          <span>{firstYear}</span>
          <span>{lastYear}</span>
        </span>
      </li>
    </ol>
  );
}
