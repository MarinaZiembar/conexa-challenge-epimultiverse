import { useQueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { QueryProvider } from './query-provider';

function Probe() {
  const client = useQueryClient();
  return <p>{client.getDefaultOptions().queries?.refetchOnWindowFocus === false ? 'ok' : 'ko'}</p>;
}

describe('QueryProvider', () => {
  it('provides the configured query client to its children', () => {
    render(
      <QueryProvider>
        <Probe />
      </QueryProvider>,
    );
    expect(screen.getByText('ok')).toBeInTheDocument();
  });
});
