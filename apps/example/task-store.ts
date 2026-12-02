import type { ThemeMode } from '@bawantharajapaksha/purenative';

export interface StorageDriver {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
export type Task = Readonly<{ id: string; title: string; notes: string; done: boolean; createdAt: number }>;
export type TaskDocument = Readonly<{ schemaVersion: 1; tasks: readonly Task[]; theme: ThemeMode }>;
export type TaskSnapshot = Readonly<{
  status: 'loading' | 'ready' | 'error';
  document: TaskDocument;
  saving: boolean;
  error: string | null;
}>;

export const STORAGE_KEY = 'purenative.tasks.v1';
export const SAVE_ERROR = 'Could not save your change. Your previous data is still on this device. Try again.';
const LOAD_ERROR = 'Could not load your saved tasks. Retry, or reset local data to start again.';

function freezeDocument(document: TaskDocument): TaskDocument {
  return Object.freeze({ ...document, tasks: Object.freeze(document.tasks.map(task => Object.freeze({ ...task }))) });
}

export function initialDocument(): TaskDocument {
  return freezeDocument({
    schemaVersion: 1, theme: 'system', tasks: [
      { id: 'sample-native', title: 'Try the native controls', notes: 'Open a task, change its status, and check the confirmation dialog.', done: false, createdAt: 1796072400000 },
      { id: 'sample-theme', title: 'Make it your own', notes: 'Try dark mode in Settings. Your theme and tasks are saved on this device.', done: false, createdAt: 1796072400001 },
      { id: 'sample-first', title: 'Open PureNative Tasks', notes: 'These are sample tasks. Add your own to explore the library.', done: true, createdAt: 1796072400002 },
    ],
  });
}

/** Strictly validate persisted data; never silently overwrite an unreadable document. */
export function parseDocument(raw: string): TaskDocument {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object') throw new Error('Invalid task document');
  const data = value as Record<string, unknown>;
  if (data.schemaVersion !== 1 || !['system', 'light', 'dark'].includes(String(data.theme)) ||
      !Array.isArray(data.tasks) || data.tasks.length > 20_000) throw new Error('Unsupported task document');
  const ids = new Set<string>();
  const tasks: Task[] = data.tasks.map((entry: unknown) => {
    if (!entry || typeof entry !== 'object') throw new Error('Invalid task');
    const task = entry as Record<string, unknown>;
    if (typeof task.id !== 'string' || !task.id || task.id.length > 100 || ids.has(task.id) ||
        typeof task.title !== 'string' || !task.title.trim() || task.title.length > 120 ||
        typeof task.notes !== 'string' || task.notes.length > 2000 || typeof task.done !== 'boolean' ||
        typeof task.createdAt !== 'number' || !Number.isFinite(task.createdAt) || task.createdAt < 0) throw new Error('Invalid task');
    ids.add(task.id);
    return { id: task.id, title: task.title, notes: task.notes, done: task.done, createdAt: task.createdAt };
  });
  return freezeDocument({ schemaVersion: 1, theme: data.theme as ThemeMode, tasks });
}

let sequence = 0;

/** Serial commits prevent concurrent writes from dropping another operation's data. */
export class TaskStore {
  private snapshot: TaskSnapshot = Object.freeze({ status: 'loading', document: initialDocument(), saving: false, error: null });
  private readonly listeners = new Set<() => void>();
  private starting: Promise<void> | undefined;
  private tail: Promise<unknown> = Promise.resolve();

  constructor(private readonly storage: StorageDriver) {}
  getSnapshot = (): TaskSnapshot => this.snapshot;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private patch(patch: Partial<TaskSnapshot>): void {
    this.snapshot = Object.freeze({ ...this.snapshot, ...patch });
    for (const listener of this.listeners) listener();
  }
  start(): Promise<void> {
    if (this.snapshot.status === 'ready') return Promise.resolve();
    if (this.starting) return this.starting;
    this.patch({ status: 'loading', error: null });
    this.starting = this.storage.getItem(STORAGE_KEY).then(raw => {
      this.patch({ document: raw === null ? initialDocument() : parseDocument(raw), status: 'ready', error: null });
    }).catch(() => { this.patch({ status: 'error', error: LOAD_ERROR }); }).finally(() => { this.starting = undefined; });
    return this.starting;
  }
  private commit(update: (document: TaskDocument) => TaskDocument, reset = false): Promise<void> {
    const operation = this.tail.then(async () => {
      if (this.snapshot.status !== 'ready' && !reset) throw new Error('Load your tasks before editing them.');
      const next = freezeDocument(update(this.snapshot.document));
      this.patch({ saving: true, error: null });
      try {
        await this.storage.setItem(STORAGE_KEY, JSON.stringify(next));
        this.patch({ document: next, saving: false, error: null, status: 'ready' });
      } catch {
        this.patch({ saving: false, error: SAVE_ERROR });
        throw new Error(SAVE_ERROR);
      }
    });
    this.tail = operation.catch(() => {});
    return operation;
  }
  async add(title: string, notes: string): Promise<Task> {
    const cleanTitle = title.trim();
    if (!cleanTitle || cleanTitle.length > 120 || notes.length > 2000) throw new Error('Enter a title of 1–120 characters and notes of up to 2,000 characters.');
    const task = Object.freeze({ id: `task-${Date.now().toString(36)}-${++sequence}`, title: cleanTitle, notes: notes.trim(), done: false, createdAt: Date.now() });
    await this.commit(document => {
      if (document.tasks.length >= 20_000) throw new Error('You have reached 20,000 tasks. Remove a task before adding another.');
      return { ...document, tasks: [task, ...document.tasks] };
    });
    return task;
  }
  toggle(id: string): Promise<void> {
    return this.commit(document => ({ ...document, tasks: document.tasks.map(task => task.id === id ? { ...task, done: !task.done } : task) }));
  }
  remove(id: string): Promise<void> {
    return this.commit(document => ({ ...document, tasks: document.tasks.filter(task => task.id !== id) }));
  }
  setTheme(theme: ThemeMode): Promise<void> {
    return this.commit(document => ({ ...document, theme }));
  }
  reset(): Promise<void> { return this.commit(() => initialDocument(), true); }
}
