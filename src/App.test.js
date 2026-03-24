import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import HomePage from './pages/home/HomePage';

test('renders home page branding', () => {
  render(
    <BrowserRouter>
      <HomePage />
    </BrowserRouter>
  );
  const branding = screen.getAllByText(/Issue Tracking System/i)[0];
  expect(branding).toBeInTheDocument();
});
