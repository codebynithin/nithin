import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}</output>;
}

/** Renders UI inside a MemoryRouter, optionally under a route pattern, with a location probe. */
export function renderWithRouter(
  ui: ReactElement,
  { path = '/', pattern }: { path?: string; pattern?: string } = {},
) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      {pattern ? (
        <Routes>
          <Route path={pattern} element={ui} />
          <Route path="*" element={null} />
        </Routes>
      ) : (
        ui
      )}
      <LocationProbe />
    </MemoryRouter>,
  );
}
