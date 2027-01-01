import { ArrowRight, Download, Mail } from 'lucide-react';
import { Link } from 'react-router';
import { Container } from '@/components/layout/container';
import { SectionHeading } from '@/components/layout/section-heading';
import { Seo } from '@/components/seo/seo';
import { personJsonLd, websiteJsonLd } from '@/components/seo/structured-data';
import { Button } from '@/components/ui/button';
import { getFeaturedProjects } from '@/content';
import { approach, experience, introduction, profile, skillGroups } from '@/content/profile';
import { ProjectRow } from '@/features/projects/project-row';
import { asset, paths } from '@/lib/paths';
import { site } from '@/lib/site';
import { CareerTrack } from './career-track';

const specRows = [
  { term: 'Role', detail: `${profile.currentRole}, ${profile.currentCompany}` },
  { term: 'Experience', detail: `${profile.yearsOfExperience} years, web and mobile` },
  { term: 'Domains', detail: 'E-commerce, logistics, healthcare, legal tech, hospitality' },
  { term: 'Core stack', detail: 'Angular · React · Node.js · NestJS' },
  { term: 'Delivery', detail: 'Kubernetes · Azure · CI/CD' },
  { term: 'Based in', detail: profile.location },
] as const;

export function HomePage() {
  const featured = getFeaturedProjects();

  return (
    <>
      <Seo
        title={site.title}
        description={site.description}
        path={paths.home}
        type="profile"
        jsonLd={[personJsonLd(), websiteJsonLd()]}
      />

      {/* Introduction */}
      <section aria-labelledby="intro-heading" className="blueprint-grid border-b border-border">
        <Container className="grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-link">{profile.positioning}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
                {profile.availability}
              </span>
            </p>
            <h1 id="intro-heading" className="mt-6 text-display font-semibold">
              {profile.name}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {introduction}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild>
                <Link to={paths.projects}>
                  View projects <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to={paths.contact}>
                  <Mail aria-hidden="true" /> Get in touch
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <a href={asset(profile.resume)} download>
                  <Download aria-hidden="true" /> Resume (PDF)
                </a>
              </Button>
            </div>
          </div>

          <aside
            aria-label="Profile summary"
            className="rounded-lg border border-border bg-surface"
          >
            <p className="eyebrow border-b border-border px-5 py-3">profile.spec</p>
            <dl className="divide-y divide-border">
              {specRows.map((row) => (
                <div key={row.term} className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-3 text-sm">
                  <dt className="font-mono text-muted-foreground">{row.term}</dt>
                  <dd>{row.detail}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </Container>
      </section>

      {/* Approach */}
      <section aria-labelledby="approach-heading" className="py-20">
        <Container>
          <SectionHeading id="approach-heading" label="01 / Approach" title="How I lead delivery" />
          <ol className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
            {approach.map((item, index) => (
              <li key={item.title} className="bg-background p-6">
                <span className="font-mono text-sm text-link">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{item.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Stack by layer */}
      <section aria-labelledby="stack-heading" className="border-y border-border bg-surface py-20">
        <Container>
          <SectionHeading
            id="stack-heading"
            label="02 / Expertise"
            title="The stack, layer by layer"
            action={
              <Link to={paths.expertise} className="link-inline text-sm">
                All expertise
              </Link>
            }
          />
          <ul className="mt-10 grid gap-2">
            {skillGroups.map((group) => (
              <li
                key={group.id}
                className="grid gap-2 rounded-md border border-border bg-background px-5 py-4 sm:grid-cols-[11rem_9rem_1fr] sm:items-baseline sm:gap-6"
              >
                <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {group.layer}
                </span>
                <span className="font-medium">{group.title}</span>
                <span className="text-sm text-muted-foreground">{group.items.join(' · ')}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Featured projects */}
      <section aria-labelledby="work-heading" className="py-20">
        <Container>
          <SectionHeading
            id="work-heading"
            label="03 / Selected work"
            title="Products I've built and led"
            action={
              <Link to={paths.projects} className="link-inline text-sm">
                All projects
              </Link>
            }
          />
          <ul className="mt-10 border-b border-border">
            {featured.map((project, index) => (
              <ProjectRow key={project.slug} project={project} index={index} />
            ))}
          </ul>
        </Container>
      </section>

      {/* Career */}
      <section aria-labelledby="career-heading" className="border-t border-border py-20">
        <Container>
          <SectionHeading
            id="career-heading"
            label="04 / Career"
            title={`${experience.length} roles since ${Math.min(...experience.map((item) => item.start))}`}
            action={
              <Link to={paths.experience} className="link-inline text-sm">
                Full experience
              </Link>
            }
          />
          <CareerTrack />
        </Container>
      </section>

      {/* Contact */}
      <section aria-labelledby="cta-heading" className="pt-4">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-border-strong p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 id="cta-heading" className="text-2xl font-semibold tracking-tight">
                Need technical leadership on a product?
              </h2>
              <p className="mt-2 text-muted-foreground">
                Web apps, mobile experiences, or a team that needs strong technical leadership.
              </p>
            </div>
            <Button asChild>
              <Link to={paths.contact}>
                Contact me <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
