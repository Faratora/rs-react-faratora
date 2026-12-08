import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { useLocalStorage } from './useLocalStorage';

function TestComponent() {
  const [value, setValue] = useLocalStorage('test-key', 'initial');
  return (
    <div>
      <span data-testid="value">{value}</span>
      <button onClick={() => setValue('updated')}>Update</button>
      <button onClick={() => setValue((prev) => prev + '!')}>Append</button>
    </div>
  );
}

describe('useLocalStorage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('returns initial value when storage is empty', () => {
    const { getByTestId } = render(<TestComponent />);
    expect(getByTestId('value').textContent).toBe('initial');
  });

  it('persists value to localStorage', () => {
    const { getByTestId, getByText } = render(<TestComponent />);
    act(() => {
      fireEvent.click(getByText('Update'));
    });
    expect(getByTestId('value').textContent).toBe('updated');
    expect(window.localStorage.getItem('test-key')).toBe(JSON.stringify('updated'));
  });

  it('loads persisted value from localStorage', () => {
    window.localStorage.setItem('test-key', JSON.stringify('persisted'));
    const { getByTestId } = render(<TestComponent />);
    expect(getByTestId('value').textContent).toBe('persisted');
  });

  it('supports functional updater', () => {
    const { getByText } = render(<TestComponent />);
    act(() => {
      fireEvent.click(getByText('Append'));
    });
    expect(window.localStorage.getItem('test-key')).toBe(JSON.stringify('initial!'));
  });

  it('ignores JSON parse errors gracefully', () => {
    window.localStorage.setItem('test-key', 'not-json');
    const { getByTestId } = render(<TestComponent />);
    expect(getByTestId('value').textContent).toBe('initial');
  });
});
