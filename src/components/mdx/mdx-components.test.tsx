import { screen } from '@testing-library/react';
import { renderWithRouter } from '@/test/render';
import { ExternalLink } from '@/components/ui/external-link';
import { MdxLink, MdxPre } from './mdx-components';

describe('MDX components', () => {
  it('renders unsafe link schemes as plain text', () => {
    renderWithRouter(<MdxLink href="javascript:alert(1)">bad</MdxLink>);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('bad')).toBeInTheDocument();
  });

  it('routes internal links through the router', () => {
    renderWithRouter(<MdxLink href="/about/">About</MdxLink>);
    const link = screen.getByRole('link', { name: 'About' });
    expect(link).toHaveAttribute('href', '/about/');
    expect(link).not.toHaveAttribute('target');
  });

  it('makes scrollable code blocks keyboard focusable', () => {
    renderWithRouter(<MdxPre>code</MdxPre>);
    expect(screen.getByText('code')).toHaveAttribute('tabindex', '0');
  });
});

describe('<ExternalLink>', () => {
  it('adds new-tab semantics only for external destinations', () => {
    renderWithRouter(
      <>
        <ExternalLink href="https://github.com/codebynithin">GitHub</ExternalLink>
        <ExternalLink href="mailto:contact@codebynithin.com">Email</ExternalLink>
      </>,
    );
    const github = screen.getByRole('link', { name: /GitHub/ });
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
    expect(github).toHaveAccessibleName('GitHub, opens in a new tab');
    expect(screen.getByRole('link', { name: 'Email' })).not.toHaveAttribute('target');
  });
});
