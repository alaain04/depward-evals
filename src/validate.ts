export interface Task {
  title: string;
  labels: string[];
}

// Rules for a task; throws on the first broken one.
export function validateTask(input: unknown): Task {
  const t = input as { title?: unknown; labels?: unknown } | null;
  if (!t || typeof t.title !== 'string' || t.title.trim() === '') {
    throw new Error('title is required');
  }
  if (t.labels !== undefined && !Array.isArray(t.labels)) {
    throw new TypeError('labels must be a list');
  }
  return { title: t.title.trim(), labels: (t.labels as string[] | undefined) ?? [] };
}
