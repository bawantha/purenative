// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { initialDocument, parseDocument, SAVE_ERROR, STORAGE_KEY, TaskStore } from './task-store';
import type { StorageDriver } from './task-store';

function memory(raw: string | null = null): StorageDriver & { read: () => string | null } {
  let value = raw;
  return { getItem: vi.fn(async () => value), setItem: vi.fn(async (_key, next) => { value = next; }), read: () => value };
}

describe('durable local task data', () => {
  it('hydrates once across StrictMode-style repeated starts', async () => {
    const driver = memory();
    const store = new TaskStore(driver);
    await Promise.all([store.start(), store.start()]);
    expect(driver.getItem).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().status).toBe('ready');
    expect(driver.setItem).not.toHaveBeenCalled();
  });

  it('serializes simultaneous changes without dropping tasks or preferences', async () => {
    const driver = memory();
    const store = new TaskStore(driver);
    await store.start();
    const [first, second] = await Promise.all([store.add('First', ''), store.add('Second', '')]);
    await Promise.all([store.toggle(first.id), store.setTheme('dark'), store.remove(second.id)]);
    const document = parseDocument(driver.read()!);
    expect(document.tasks.find(task => task.id === first.id)?.done).toBe(true);
    expect(document.tasks.find(task => task.id === second.id)).toBeUndefined();
    expect(document.theme).toBe('dark');
    expect(document).toEqual(store.getSnapshot().document);
  });

  it('preserves the previous snapshot when a write fails, and allows a retry', async () => {
    const driver = memory();
    const store = new TaskStore(driver);
    await store.start();
    const before = store.getSnapshot().document;
    vi.mocked(driver.setItem).mockRejectedValueOnce(new Error('disk full'));
    await expect(store.add('Unsaved', '')).rejects.toThrow(SAVE_ERROR);
    expect(store.getSnapshot().document).toBe(before);
    expect(store.getSnapshot().saving).toBe(false);
    await store.add('Retried', '');
    expect(store.getSnapshot().error).toBeNull();
    expect(store.getSnapshot().document.tasks[0]?.title).toBe('Retried');
  });

  it('does not replace unreadable or future-schema data without an explicit reset', async () => {
    const driver = memory('{"schemaVersion":99,"tasks":[]}');
    const store = new TaskStore(driver);
    await store.start();
    expect(store.getSnapshot().status).toBe('error');
    expect(driver.setItem).not.toHaveBeenCalled();
    await expect(store.add('Blocked', '')).rejects.toThrow('Load your tasks');
    expect(driver.read()).toBe('{"schemaVersion":99,"tasks":[]}');
    await store.reset();
    expect(driver.setItem).toHaveBeenCalledWith(STORAGE_KEY, expect.any(String));
    expect(store.getSnapshot().status).toBe('ready');
  });

  it('rejects invalid entries, duplicate IDs, invalid preferences and oversized input', async () => {
    const valid = initialDocument();
    expect(() => parseDocument(JSON.stringify({ ...valid, tasks: [valid.tasks[0], valid.tasks[0]] }))).toThrow();
    expect(() => parseDocument(JSON.stringify({ ...valid, theme: 'invalid' }))).toThrow();
    const store = new TaskStore(memory());
    await store.start();
    await expect(store.add('  ', '')).rejects.toThrow();
    await expect(store.add('x'.repeat(121), '')).rejects.toThrow();
    await expect(store.add('Valid', 'x'.repeat(2001))).rejects.toThrow();
  });

  it('keeps snapshots immutable and stops notifying unsubscribed listeners', async () => {
    const store = new TaskStore(memory());
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    await store.start();
    expect(listener).toHaveBeenCalled();
    unsubscribe();
    listener.mockClear();
    const task = await store.add('  Trimmed  ', '  notes  ');
    expect(task.title).toBe('Trimmed');
    expect(task.notes).toBe('notes');
    expect(listener).not.toHaveBeenCalled();
    expect(Object.isFrozen(store.getSnapshot().document.tasks)).toBe(true);
    expect(Object.isFrozen(store.getSnapshot().document.tasks[0])).toBe(true);
  });

  it('never writes more tasks than the persisted-data reader can accept', async () => {
    const raw = JSON.stringify({ schemaVersion: 1, theme: 'system', tasks: Array.from({ length: 20_000 }, (_, id) => ({
      id: `limit-${id}`, title: 'Task', notes: '', done: false, createdAt: 1,
    })) });
    const driver = memory(raw);
    const store = new TaskStore(driver);
    await store.start();
    await expect(store.add('One too many', '')).rejects.toThrow('20,000 tasks');
    expect(driver.read()).toBe(raw);
    expect(driver.setItem).not.toHaveBeenCalled();
  });
});
