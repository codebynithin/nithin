import { paths } from '@/lib/paths';

export interface NavItem {
  label: string;
  to: string;
}

export const primaryNav: NavItem[] = [
  { label: 'About', to: paths.about },
  { label: 'Experience', to: paths.experience },
  { label: 'Expertise', to: paths.expertise },
  { label: 'Projects', to: paths.projects },
  { label: 'Articles', to: paths.articles },
  { label: 'Contact', to: paths.contact },
];
