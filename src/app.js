const express = require('express');
const { validateNote } = require('./validate');

// A small notes API. Several calls here were removed or changed in Express 5.
function createApp(store = new Map(), { onCreate = () => {} } = {}) {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded());

  app.get('/notes/:id', (req, res) => {
    const note = store.get(req.param('id'));
    if (!note) return res.status(404).json({ error: 'not found' });
    res.json(note);
  });

  app.post('/notes', (req, res) => {
    let note;
    try {
      note = validateNote(req.body);
    } catch (err) {
      return res.json({ error: err.message }, 400);
    }
    const id = String(store.size + 1);
    store.set(id, { id, ...note });
    onCreate(store.get(id));
    res.json(store.get(id), 201);
  });

  app.del('/notes/:id', (req, res) => {
    store.delete(req.params.id);
    res.sendStatus(204);
  });

  // Attachments live under /files/<id>/<path>; the rest of the path is the file name.
  app.get('/files/*', (req, res) => res.json({ path: req.params[0] }));

  app.get('/greeting', (req, res) => {
    res.send(req.acceptsLanguage('es') ? 'hola' : 'hello');
  });

  return app;
}

module.exports = { createApp };
