import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { Container } from '@/components/layout/container';
import { Seo } from '@/components/seo/seo';
import { Button } from '@/components/ui/button';

interface NotFoundProps {
  title?: string;
  message?: string;
  backTo?: { href: string; label: string };
  path?: string;
}

export function NotFound({
  title = 'Page not found',
  message = "The page you're looking for doesn't exist or has moved.",
  backTo = { href: '/', label: 'Back to home' },
  path = '/404/',
}: NotFoundProps) {
  return (
    <>
      <Seo title={title} description={message} path={path} noindex />
      <Container className="py-24 sm:py-32">
        <p className="eyebrow">
          <span className="text-error">404</span> / Not found
        </p>
        <h1 className="mt-4 text-title font-semibold">{title}</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">{message}</p>
        <Button asChild variant="outline" className="mt-8">
          <Link to={backTo.href}>
            <ArrowLeft aria-hidden="true" /> {backTo.label}
          </Link>
        </Button>
      </Container>
    </>
  );
}
