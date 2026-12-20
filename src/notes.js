// The notes API of the service, on top of the JSON client.
const { getJson, postJson, deleteJson } = require('./client');
const { HttpError } = require('./errors');

function notesApi(base, token) {
  const headers = { authorization: `Bearer ${token}` };
  return {
    async list(tags = []) {
      const { body } = await getJson(`${base}/notes`, { query: { tag: tags }, headers });
      return body.notes;
    },
    async create(title) {
      const { status, body } = await postJson(`${base}/notes`, { title }, { headers });
      return { created: status === 201, id: body.id };
    },
    async remove(id) {
      try {
        await deleteJson(`${base}/notes/${encodeURIComponent(id)}`, { headers });
        return true;
      } catch (err) {
        if (err instanceof HttpError && err.status === 404) return false;
        throw err;
      }
    },
  };
}

module.exports = { notesApi };
