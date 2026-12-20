import express, { Request, Response } from 'express';
import { Task, validateTask } from './validate';

export type Stored = Task & { id: string };
export interface Hooks {
  onCreate?: (task: Stored) => void;
}

// A small tasks API. Several calls here were removed or changed in Express 5.
export function createApp(store = new Map<string, Stored>(), hooks: Hooks = {}) {
  const app = express();
  app.use(express.json());

  app.get('/tasks/:id', (req: Request, res: Response) => {
    const task = store.get(req.param('id'));
    if (!task) return res.status(404).json({ error: 'not found' });
    res.json(task);
  });

  app.post('/tasks', (req: Request, res: Response) => {
    let task: Task;
    try {
      task = validateTask(req.body);
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
    const stored = { id: String(store.size + 1), ...task };
    store.set(stored.id, stored);
    hooks.onCreate?.(stored);
    res.status(201).json(stored);
  });

  app.delete('/tasks/:id', (req: Request, res: Response) => {
    store.delete(req.params.id);
    res.sendStatus(204);
  });

  // A form button: mark done, then back to the page it was pressed on.
  app.post('/tasks/:id/done', (req: Request, res: Response) => {
    const task = store.get(req.params.id);
    if (task) store.set(task.id, { ...task, labels: [...task.labels, 'done'] });
    res.redirect('back');
  });

  // Exports live under /export/<format>/<path>; the rest of the path names the file.
  app.get('/export/:format/*', (req: Request, res: Response) => {
    const file: string = req.params[0];
    res.json({ format: req.params.format, file });
  });

  return app;
}
