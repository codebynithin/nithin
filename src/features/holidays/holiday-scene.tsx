import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { holidayGreeting, type Holiday, type HolidayPhase } from './season';
import { startSky } from './sky';

const bulbColors: Record<HolidayPhase, readonly [string, string, string, string]> = {
  christmas: ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8'],
  'new-year': ['#f59e0b', '#38bdf8', '#fbbf24', '#a78bfa'],
};

/** Snow (plus fireworks at New Year), a string of lights under the header, and a greeting. */
export default function HolidayScene({
  holiday,
  onDismiss,
}: {
  holiday: Holiday;
  onDismiss: () => void;
}) {
  return (
    <div className="print:hidden">
      <Sky phase={holiday.phase} />
      <LightString phase={holiday.phase} />
      <aside
        aria-label="Seasonal greeting"
        className="fixed bottom-4 right-4 z-30 flex items-center gap-1 rounded-md border border-border-strong bg-surface py-1 pl-4 pr-1 text-sm"
      >
        <p>{holidayGreeting(holiday)}</p>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          aria-label="Turn off holiday effects"
          title="Turn off holiday effects"
        >
          <X aria-hidden="true" />
        </Button>
      </aside>
    </div>
  );
}

/** Drawn behind the page content so text and controls stay readable and clickable. */
function Sky({ phase }: { phase: HolidayPhase }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;
    const update = () => {
      stop?.();
      stop = reducedMotion.matches ? undefined : startSky(canvas, phase === 'new-year');
    };
    update();
    reducedMotion.addEventListener('change', update);
    return () => {
      reducedMotion.removeEventListener('change', update);
      stop?.();
    };
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 size-full"
    />
  );
}

/** Bulb positions along one 120px swag of the wire. */
const bulbs = [
  { x: 15, y: 10 },
  { x: 45, y: 14 },
  { x: 75, y: 14 },
  { x: 105, y: 10 },
] as const;

function LightString({ phase }: { phase: HolidayPhase }) {
  const colors = bulbColors[phase];
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-16 z-30 h-5">
      <svg className="absolute inset-0 size-full">
        <pattern id="holiday-wire" width="120" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 1 Q60 17 120 1" fill="none" className="stroke-border-strong" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#holiday-wire)" />
      </svg>
      {/* Two alternating sets, so the twinkle only animates the opacity of two layers. */}
      {[0, 1].map((set) => (
        <svg key={set} className="holiday-lights absolute inset-0 size-full">
          <pattern
            id={`holiday-bulbs-${set}`}
            width="120"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            {bulbs.map(({ x, y }, index) =>
              index % 2 === set ? (
                <ellipse key={x} cx={x} cy={y} rx="3" ry="4.5" fill={colors[index]} />
              ) : null,
            )}
          </pattern>
          <rect width="100%" height="100%" fill={`url(#holiday-bulbs-${set})`} />
        </svg>
      ))}
    </div>
  );
}
