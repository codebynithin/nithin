import type { ReactNode } from 'react';
import { Container } from './container';

interface PageHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
}

/** Consistent page opening: section index, title, and an optional introduction. */
export function PageHeader({ index, eyebrow, title, intro, children }: PageHeaderProps) {
  return (
    <header className="border-b border-border">
      <Container className="py-14 sm:py-20">
        <p className="eyebrow">
          <span className="text-link">{index}</span>
          <span aria-hidden="true"> / </span>
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-title font-semibold">{title}</h1>
        {intro ? (
          <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {intro}
          </div>
        ) : null}
        {children}
      </Container>
    </header>
  );
}
