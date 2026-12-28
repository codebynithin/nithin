import { Award } from 'lucide-react';
import { Link } from 'react-router';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Seo } from '@/components/seo/seo';
import { Badge } from '@/components/ui/badge';
import { getProjects } from '@/content';
import { experience, profile } from '@/content/profile';
import { asset, paths } from '@/lib/paths';

export function ExperiencePage() {
  const projects = getProjects();

  return (
    <>
      <Seo
        title="Professional experience"
        description={`Career history of ${profile.name}, from Geojit BNP Paribas to UI Team Lead at Sorice Solutions, covering healthcare, enterprise, and client web projects.`}
        path={paths.experience}
      />
      <PageHeader
        index="02"
        eyebrow="Experience"
        title="Career journey"
        intro={
          <p>
            {profile.yearsOfExperience} years across enterprise products, healthcare platforms,
            client websites, and design, now leading UI engineering at {profile.currentCompany}.
          </p>
        }
      />

      <Container className="py-16">
        <ol className="relative grid gap-14 border-l border-border pl-6 sm:pl-10">
          {experience.map((item) => {
            const related = item.projectSlugs
              .map((slug) => projects.find((project) => project.slug === slug))
              .filter((project) => project !== undefined);
            return (
              <li key={item.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute top-2 -left-[1.6rem] size-2.5 rounded-full ring-4 ring-background sm:-left-[2.85rem] ${item.end === null ? 'bg-accent' : 'bg-border-strong'}`}
                />
                <article
                  aria-labelledby={`${item.id}-title`}
                  className="grid gap-4 lg:grid-cols-[13rem_1fr] lg:gap-10"
                >
                  <p className="font-mono text-sm text-muted-foreground">{item.period}</p>
                  <div>
                    <h2 id={`${item.id}-title`} className="text-xl font-semibold tracking-tight">
                      {item.role}
                    </h2>
                    <p className="mt-1 text-muted-foreground">{item.company}</p>
                    <p className="mt-4 max-w-2xl leading-relaxed">{item.summary}</p>

                    {item.stack.length > 0 ? (
                      <ul
                        aria-label={`Technologies as ${item.role} at ${item.company}`}
                        className="mt-5 flex flex-wrap gap-2"
                      >
                        {item.stack.map((tech) => (
                          <li key={tech}>
                            <Badge>{tech}</Badge>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {related.length > 0 ? (
                      <div className="mt-6">
                        <h3 className="eyebrow">Key projects</h3>
                        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                          {related.map((project) => (
                            <li key={project.slug}>
                              <Link
                                to={paths.project(project.slug)}
                                className="block h-full rounded-md border border-border p-4 transition-colors hover:border-border-strong"
                              >
                                <span className="font-medium text-link">{project.title}</span>
                                <span className="mt-1 block text-sm text-muted-foreground">
                                  {project.summary}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {item.recognition ? (
                      <figure className="mt-8 grid gap-5 rounded-lg border border-border bg-surface p-5 sm:grid-cols-[1fr_1.1fr] sm:items-center">
                        <picture>
                          <source srcSet={asset(item.recognition.image.webp)} type="image/webp" />
                          <img
                            src={asset(item.recognition.image.src)}
                            alt={item.recognition.image.alt}
                            width={item.recognition.image.width}
                            height={item.recognition.image.height}
                            loading="lazy"
                            decoding="async"
                            className="h-auto w-full rounded-sm border border-border"
                          />
                        </picture>
                        <figcaption>
                          <p className="flex items-center gap-2 font-semibold">
                            <Award aria-hidden="true" className="size-4 text-link" />
                            {item.recognition.title}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            {item.recognition.description}
                          </p>
                        </figcaption>
                      </figure>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </Container>
    </>
  );
}
