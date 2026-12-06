import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Seo } from '@/components/seo/seo';
import { Badge } from '@/components/ui/badge';
import { leadershipCapabilities, profile, skillGroups } from '@/content/profile';
import { paths } from '@/lib/paths';

export function ExpertisePage() {
  return (
    <>
      <Seo
        title="Technical expertise"
        description={`Technical expertise of ${profile.name}: frontend (React, Angular, Vue.js), backend (Node.js, NestJS), databases, mobile (Flutter, React Native), cloud delivery, and design.`}
        path={paths.expertise}
      />
      <PageHeader
        index="03"
        eyebrow="Expertise"
        title="Full-stack expertise, organised by layer"
        intro={
          <p>
            Technologies used across {profile.yearsOfExperience} years of delivery, grouped the way
            they fit together in a system.
          </p>
        }
      />

      <Container className="grid gap-16 py-16">
        <section
          aria-labelledby="leadership-heading"
          className="grid gap-6 lg:grid-cols-[16rem_1fr]"
        >
          <h2 id="leadership-heading" className="text-xl font-semibold tracking-tight">
            Architecture &amp; leadership
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {leadershipCapabilities.map((item) => (
              <li key={item} className="rounded-md border border-border bg-surface px-4 py-3">
                {item}
              </li>
            ))}
          </ul>
        </section>

        {skillGroups.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`${group.id}-heading`}
            className="grid gap-6 border-t border-border pt-10 lg:grid-cols-[16rem_1fr]"
          >
            <div>
              <p className="eyebrow">{group.layer}</p>
              <h2 id={`${group.id}-heading`} className="mt-2 text-xl font-semibold tracking-tight">
                {group.title}
              </h2>
            </div>
            <div>
              <p className="text-muted-foreground">{group.description}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li key={item}>
                    <Badge className="px-2.5 py-1 text-sm">{item}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
