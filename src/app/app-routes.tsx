import { Route, Routes } from 'react-router';
import { AboutPage } from '@/features/about/about-page';
import { ArticleDetailPage } from '@/features/articles/article-detail-page';
import { ArticlesPage } from '@/features/articles/articles-page';
import { ContactPage } from '@/features/contact/contact-page';
import { ExperiencePage } from '@/features/experience/experience-page';
import { ExpertisePage } from '@/features/expertise/expertise-page';
import { HomePage } from '@/features/home/home-page';
import { NotFound } from '@/features/not-found/not-found';
import { ProjectDetailPage } from '@/features/projects/project-detail-page';
import { ProjectsPage } from '@/features/projects/projects-page';
import { RootLayout } from './root-layout';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="experience" element={<ExperiencePage />} />
        <Route path="expertise" element={<ExpertisePage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:slug" element={<ProjectDetailPage />} />
        <Route path="articles" element={<ArticlesPage />} />
        <Route path="articles/:slug" element={<ArticleDetailPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
