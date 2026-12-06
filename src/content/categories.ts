/** Kept separate from schema.ts so the browser bundle does not include Zod. */
export const PROJECT_CATEGORIES = ['Platform', 'Website'] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
