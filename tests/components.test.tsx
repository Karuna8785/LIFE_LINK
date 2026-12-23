import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../src/App';

describe('LIFE_LINK Application UI', () => {
  it('renders Command Center and switches views cleanly', () => {
    render(<App />);
    expect(screen.getByText('LIFE_LINK')).toBeInTheDocument();
    expect(screen.getByText('Regional Command Center')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Compatibility Lab'));
    expect(screen.getByText('Interactive Crossmatch & Rule Evaluator')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Organ & HLA Exchange'));
    expect(screen.getByText('Active Organ Offers')).toBeInTheDocument();
  });

  it('opens SOS modal when Raise SOS is clicked', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Raise SOS'));
    expect(screen.getByText('Raise Emergency SOS Request')).toBeInTheDocument();
  });
});
