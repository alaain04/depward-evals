import { validateTask } from '../src/validate';

describe('validateTask', () => {
  test('trims the title and defaults labels', () => {
    expect(validateTask({ title: ' a ' })).toEqual({ title: 'a', labels: [] });
  });

  test('a missing title is an error', () => {
    expect(() => validateTask({})).toThrowError('title is required');
  });

  test('labels must be a list', () => {
    expect(() => validateTask({ title: 'a', labels: 'x' })).toThrowError(TypeError);
  });
});
