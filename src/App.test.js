import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => localStorage.clear());

test('shows the default script', () => {
  render(<App />);
  expect(screen.getByTestId('script')).toHaveTextContent(/welcome to the teleprompter/i);
});

test('edits and keeps the script', () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText(/edit script/i));
  fireEvent.change(screen.getByLabelText('Script'), { target: { value: 'Hello audience' } });
  fireEvent.click(screen.getByLabelText(/done editing/i));
  expect(screen.getByTestId('script')).toHaveTextContent('Hello audience');
  expect(localStorage.getItem('teleprompter-script')).toBe('Hello audience');
});

test('keyboard shortcuts change font size and mirror the text', () => {
  render(<App />);
  const script = screen.getByTestId('script');
  fireEvent.keyDown(window, { code: 'ArrowRight' });
  expect(script.style.fontSize).toBe('3.5rem');
  fireEvent.keyDown(window, { code: 'Semicolon' });
  expect(script.style.transform).toBe('scaleX(-1)');
});

test('space toggles play and pause', () => {
  render(<App />);
  fireEvent.keyDown(window, { code: 'Space' });
  expect(screen.getAllByLabelText(/pause/i).length).toBeGreaterThan(0);
  fireEvent.keyDown(window, { code: 'Space' });
  expect(screen.queryByLabelText(/pause/i)).toBeNull();
});
