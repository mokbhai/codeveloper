import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

describe('Example Frontend Tests', () => {
  describe('Basic assertions', () => {
    it('should pass a simple test', () => {
      expect(1 + 1).toBe(2);
    });

    it('should handle async operations', async () => {
      const result = await Promise.resolve(42);
      expect(result).toBe(42);
    });

    it('should work with objects', () => {
      const obj = { name: 'test', value: 123 };
      expect(obj).toEqual({
        name: 'test',
        value: 123,
      });
    });
  });

  describe('React Testing Library', () => {
    it('should render a simple component', () => {
      const TestComponent = () => <div>Hello World</div>;
      render(<TestComponent />);
      expect(screen.getByText('Hello World')).toBeInTheDocument();
    });

    it('should find elements by text', () => {
      const TestComponent = () => (
        <div>
          <h1>Test Title</h1>
          <p>Test paragraph</p>
        </div>
      );
      render(<TestComponent />);
      expect(screen.getByRole('heading', { name: 'Test Title' })).toBeInTheDocument();
      expect(screen.getByText('Test paragraph')).toBeInTheDocument();
    });
  });
});
