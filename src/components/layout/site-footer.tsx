import { Link } from 'react-router';
import { primaryNav } from '@/app/navigation';
import { profile } from '@/content/profile';
import { ExternalLink } from '@/components/ui/external-link';
import { site } from '@/lib/site';
import { Container } from './container';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <Container className="grid gap-10 py-12 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-medium">{profile.name}</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {profile.positioning}. {profile.currentRole} at {profile.currentCompany}, based in{' '}
            {profile.location}.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow">Pages</p>
          <ul className="mt-3 grid gap-2 text-sm">
            {primaryNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-muted-foreground hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow">Elsewhere</p>
          <ul className="mt-3 grid gap-2 text-sm">
            <li>
              <ExternalLink
                href={profile.social.github}
                className="text-muted-foreground hover:text-foreground"
              >
                GitHub
              </ExternalLink>
            </li>
            <li>
              <ExternalLink
                href={profile.social.linkedin}
                className="text-muted-foreground hover:text-foreground"
              >
                LinkedIn
              </ExternalLink>
            </li>
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="text-muted-foreground hover:text-foreground"
              >
                {profile.email}
              </a>
            </li>
            <li>
              <a href={profile.phone.href} className="text-muted-foreground hover:text-foreground">
                {profile.phone.display}
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <Container className="flex flex-wrap justify-between gap-3 border-t border-border py-6 text-xs text-muted-foreground">
        <p>
          © {__BUILD_YEAR__} {profile.name}. All rights reserved.
        </p>
        <ExternalLink href={site.sourceRepository} className="font-mono hover:text-foreground">
          Source on GitHub
        </ExternalLink>
      </Container>
    </footer>
  );
}
