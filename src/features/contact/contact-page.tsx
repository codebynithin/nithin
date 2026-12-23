import { ArrowUpRight, Download, Mail, MapPin, Phone } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '@/components/ui/brand-icons';
import type { ReactNode } from 'react';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Seo } from '@/components/seo/seo';
import { ExternalLink } from '@/components/ui/external-link';
import { profile } from '@/content/profile';
import { asset, paths } from '@/lib/paths';

interface ChannelProps {
  icon: ReactNode;
  label: string;
  value: string;
  children: (content: ReactNode, className: string) => ReactNode;
}

function Channel({ icon, label, value, children }: ChannelProps) {
  const content = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 text-link">{icon}</span>
        <span className="min-w-0">
          <span className="eyebrow block">{label}</span>
          <span className="mt-1 block text-lg font-medium break-all">{value}</span>
        </span>
      </span>
      <ArrowUpRight aria-hidden="true" className="size-5 text-muted-foreground" />
    </>
  );
  return (
    <li>
      {children(
        content,
        'flex items-center justify-between gap-4 rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong',
      )}
    </li>
  );
}

export function ContactPage() {
  return (
    <>
      <Seo
        title="Contact"
        description={`Contact ${profile.name} about web apps, mobile experiences, or technical leadership. Email ${profile.email}.`}
        path={paths.contact}
      />
      <PageHeader
        index="06"
        eyebrow="Contact"
        title="Let's build something great together"
        intro={
          <p>
            Have a project in mind? Whether it's a web app, a mobile experience, or a team that
            needs strong technical leadership, I'd love to hear from you.
          </p>
        }
      >
        <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
          {profile.availability}
          <span aria-hidden="true">·</span>
          <MapPin aria-hidden="true" className="size-4" /> {profile.location}
        </p>
      </PageHeader>

      <Container className="py-14">
        <ul className="grid gap-4 md:grid-cols-2">
          <Channel icon={<Mail aria-hidden="true" />} label="Email" value={profile.email}>
            {(content, className) => (
              <a href={`mailto:${profile.email}`} className={className}>
                {content}
              </a>
            )}
          </Channel>
          <Channel icon={<Phone aria-hidden="true" />} label="Phone" value={profile.phone.display}>
            {(content, className) => (
              <a href={profile.phone.href} className={className}>
                {content}
              </a>
            )}
          </Channel>
          <Channel
            icon={<LinkedInIcon className="size-6" />}
            label="LinkedIn"
            value="in/codebynithin"
          >
            {(content, className) => (
              <ExternalLink href={profile.social.linkedin} className={className}>
                {content}
              </ExternalLink>
            )}
          </Channel>
          <Channel icon={<GitHubIcon className="size-6" />} label="GitHub" value="codebynithin">
            {(content, className) => (
              <ExternalLink href={profile.social.github} className={className}>
                {content}
              </ExternalLink>
            )}
          </Channel>
          <Channel icon={<Download aria-hidden="true" />} label="Resume" value="Download PDF">
            {(content, className) => (
              <a href={asset(profile.resume)} download className={className}>
                {content}
              </a>
            )}
          </Channel>
        </ul>
      </Container>
    </>
  );
}
