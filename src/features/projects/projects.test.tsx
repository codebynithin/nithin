import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getProjects } from '@/content';
import { renderWithRouter } from '@/test/render';
import { availableFilters, filterProjects } from './filter-projects';
import { ProjectDetailPage } from './project-detail-page';
import { ProjectsPage } from './projects-page';

describe('project filtering', () => {
  it('only offers filters when more than one category exists', () => {
    const projects = getProjects();
    expect(availableFilters(projects)).toEqual(['All', 'Platform', 'Website']);
    expect(availableFilters(projects.filter((p) => p.category === 'Website'))).toEqual([]);
  });

  it('filters by category', () => {
    const websites = filterProjects(getProjects(), 'Website');
    expect(websites.length).toBeGreaterThan(0);
    expect(websites.every((p) => p.category === 'Website')).toBe(true);
  });
});

describe('<ProjectsPage>', () => {
  it('filters the visible list and reflects state with aria-pressed', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ProjectsPage />, { path: '/projects/' });
    const list = screen.getByTestId('project-list');
    const total = within(list).getAllByRole('listitem').length;

    const platforms = screen.getByRole('button', { name: 'Platforms' });
    await user.click(platforms);
    expect(platforms).toHaveAttribute('aria-pressed', 'true');
    const filtered = within(screen.getByTestId('project-list')).getAllByRole('listitem');
    expect(filtered.length).toBeLessThan(total);
    expect(screen.getByRole('heading', { name: '4medica Portal' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Beach Plum Villa' })).not.toBeInTheDocument();
    expect(screen.getByText(`Showing ${filtered.length} projects`)).toBeInTheDocument();
  });

  it('navigates to a project detail page when a project is chosen', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ProjectsPage />, { path: '/projects/' });
    await user.click(screen.getByRole('link', { name: 'Dubai Trade' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/projects/dubai-trade/');
  });
});

describe('<ProjectDetailPage>', () => {
  it('renders MDX content and a safe external link for a valid slug', () => {
    renderWithRouter(<ProjectDetailPage />, {
      path: '/projects/4medica-portal/',
      pattern: '/projects/:slug/',
    });
    expect(screen.getByRole('heading', { level: 1, name: '4medica Portal' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Overview' })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /portal\.4medica\.io/ });
    expect(link).toHaveAttribute('href', 'https://portal.4medica.io/');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('shows a not-found state with a way back for an unknown slug', () => {
    renderWithRouter(<ProjectDetailPage />, {
      path: '/projects/does-not-exist/',
      pattern: '/projects/:slug/',
    });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Project not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /All projects/ })).toHaveAttribute(
      'href',
      '/projects/',
    );
  });
});
