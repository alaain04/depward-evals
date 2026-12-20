const { validateNote } = require('../src/validate');

describe('validateNote', () => {
  test('trims the title and defaults tags', () => {
    expect(validateNote({ title: ' a ' })).toEqual({ title: 'a', tags: [] });
  });

  test('a missing title is an error', () => {
    expect(() => validateNote({})).toThrowError('title is required');
  });

  test('tags must be a list', () => {
    expect(() => validateNote({ title: 'a', tags: 'x' })).toThrowError(TypeError);
  });
});
