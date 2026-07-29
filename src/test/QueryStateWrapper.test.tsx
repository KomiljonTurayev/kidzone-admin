import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import QueryStateWrapper from '../components/QueryStateWrapper';

describe('QueryStateWrapper', () => {
  it('shows the default loading message while isLoading is true', () => {
    render(
      <QueryStateWrapper isLoading error={null}>
        <p>Content</p>
      </QueryStateWrapper>
    );
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('shows a custom loading message', () => {
    render(
      <QueryStateWrapper isLoading error={null} loadingMessage="Fetching…">
        <p>Content</p>
      </QueryStateWrapper>
    );
    expect(screen.getByText('Fetching…')).toBeInTheDocument();
  });

  it('shows a network-specific message for a Network Error', () => {
    render(
      <QueryStateWrapper isLoading={false} error={new Error('Network Error')}>
        <p>Content</p>
      </QueryStateWrapper>
    );
    expect(screen.getByText(/Cannot reach server/)).toBeInTheDocument();
  });

  it('shows the prefixed error message for other errors', () => {
    render(
      <QueryStateWrapper isLoading={false} error={new Error('Boom')} errorMessagePrefix="Failed to load users">
        <p>Content</p>
      </QueryStateWrapper>
    );
    expect(screen.getByText('Failed to load users: Boom')).toBeInTheDocument();
  });

  it('falls back to "Unknown error" when the error has no message', () => {
    render(
      <QueryStateWrapper isLoading={false} error={{}}>
        <p>Content</p>
      </QueryStateWrapper>
    );
    expect(screen.getByText(/Unknown error/)).toBeInTheDocument();
  });

  it('renders children when not loading and there is no error', () => {
    render(
      <QueryStateWrapper isLoading={false} error={null}>
        <p>Content</p>
      </QueryStateWrapper>
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
