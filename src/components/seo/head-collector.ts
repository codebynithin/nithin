import { createContext } from 'react';
import type { HeadData } from './head';

/** Collects head data during prerendering. Absent (null) in the browser. */
export interface HeadCollector {
  collect: (head: HeadData) => void;
}

export const HeadCollectorContext = createContext<HeadCollector | null>(null);
