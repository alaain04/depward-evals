// Rules for a note; throws on the first broken one.
function validateNote(note) {
  if (!note || typeof note.title !== 'string' || note.title.trim() === '') {
    throw new Error('title is required');
  }
  if (note.title.length > 80) throw new Error('title is too long');
  if (note.tags !== undefined && !Array.isArray(note.tags)) {
    throw new TypeError('tags must be a list');
  }
  return { title: note.title.trim(), tags: note.tags || [] };
}

module.exports = { validateNote };
