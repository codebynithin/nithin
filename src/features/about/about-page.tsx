import { Download } from 'lucide-react';
import { Link } from 'react-router';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Seo } from '@/components/seo/seo';
import { personJsonLd } from '@/components/seo/structured-data';
import { Button } from '@/components/ui/button';
import {
  approach,
  biography,
  certifications,
  education,
  languages,
  profile,
  stats,
} from '@/content/profile';
import { asset, paths } from '@/lib/paths';

export function AboutPage() {
  return (
    <>
      <Seo
        title="About"
        description={`About ${profile.name}: ${profile.currentRole} at ${profile.currentCompany} with ${profile.yearsOfExperience} years in full-stack web and mobile development.`}
        path={paths.about}
        type="profile"
        jsonLd={[personJsonLd()]}
      />
      <PageHeader
        index="01"
        eyebrow="About"
        title="Building digital products people love"
        intro={<p>{biography[0]}</p>}
      />

      <Container className="grid gap-16 py-16 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-12">
          <section aria-labelledby="bio-heading">
            <h2 id="bio-heading" className="text-2xl font-semibold tracking-tight">
              Background
            </h2>
            <div className="mt-4 space-y-4 text-lg leading-relaxed text-muted-foreground">
              {biography.slice(1).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p>
                The path here runs from back-office operations and graphic design to enterprise UI
                engineering and team leadership. See the{' '}
                <Link to={paths.experience} className="link-inline">
                  full career history
                </Link>
                .
              </p>
            </div>
          </section>

          <section aria-labelledby="approach-heading">
            <h2 id="approach-heading" className="text-2xl font-semibold tracking-tight">
              Approach
            </h2>
            <ul className="mt-6 grid gap-6">
              {approach.map((item) => (
                <li key={item.title} className="border-l-2 border-accent pl-5">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{item.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="learning-heading" className="grid gap-10 sm:grid-cols-2">
            <div>
              <h2 id="learning-heading" className="text-xl font-semibold tracking-tight">
                Certifications
              </h2>
              <ul className="mt-4 grid gap-4">
                {certifications.map((item) => (
                  <li key={item.title}>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.issuer} · {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Education</h2>
              <ul className="mt-4 grid gap-4">
                {education.map((item) => (
                  <li key={item.title}>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.period} · {item.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <aside aria-label="At a glance" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-surface p-4">
                <dt className="text-xs leading-snug text-muted-foreground">{stat.label}</dt>
                <dd className="mt-2 font-mono text-2xl font-medium">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <dl className="divide-y divide-border rounded-lg border border-border bg-surface text-sm">
            {[
              ['Current role', profile.currentRole],
              ['Company', profile.currentCompany],
              ['Location', profile.location],
              ['Languages', languages.join(', ')],
            ].map(([term, detail]) => (
              <div key={term} className="grid grid-cols-[7.5rem_1fr] gap-4 px-5 py-3">
                <dt className="font-mono text-muted-foreground">{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <Button asChild variant="outline" className="w-full">
            <a href={asset(profile.resume)} download>
              <Download aria-hidden="true" /> Download resume (PDF)
            </a>
          </Button>
        </aside>
      </Container>
    </>
  );
}
