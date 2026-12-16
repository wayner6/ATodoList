import { describe, expect, it } from "vitest";
import {
  DEFAULT_LIST_ID,
  TRASH_RETENTION_MS,
  createDB,
  createTask,
  createTodoStore,
  sortTasks,
  taskPriority,
  trashedTasks,
  type PlatformAdapter,
} from "../src";

function makeMemoryAdapter(): PlatformAdapter {
  let saved: ReturnType<typeof createDB> | null = null;
  const kv = new Map<string, string>();
  return {
    loadDb: async () => ({ db: saved, path: "memory://todo.json" }),
    saveDb: async (db: ReturnType<typeof createDB>) => {
      saved = db;
    },
    kvGet: async (k: string) => kv.get(k) ?? null,
    kvSet: async (k: string, v: string) => {
      kv.set(k, v);
    },
    kvGetSync: (k: string) => kv.get(k) ?? null,
    secretGet: async () => null,
    secretSet: async () => {},
    secretDelete: async () => {},
    attachmentAdd: async () => ({
      id: "a1",
      name: "a.txt",
      size: 1,
      mime: "text/plain",
      relPath: "attachments/a.txt",
      updatedAt: 0,
    }),
    attachmentRead: async () => "",
    attachmentSave: async () => {},
    attachmentExists: async () => false,
    attachmentDelete: async () => {},
    webdavDownload: async () => ({ status: 404, body: "" }),
    webdavUpload: async () => ({ status: 201, precondition: false }),
    webdavDownloadBinary: async () => "",
    webdavUploadBinary: async () => ({ status: 201, precondition: false }),
  } as unknown as PlatformAdapter;
}

describe("5-star priority, 30-day Trash, and batch operations", () => {
  it("normalizes 0-5 star priorities and sorts highest priority first", () => {
    const t0 = createTask("dev", { listId: DEFAULT_LIST_ID, title: "none" });
    const tLegacyHigh = createTask("dev", {
      listId: DEFAULT_LIST_ID,
      title: "legacy high",
      importance: "high",
    });
    const t5 = createTask("dev", {
      listId: DEFAULT_LIST_ID,
      title: "five stars",
      priority: 5,
    });
    const t2 = createTask("dev", {
      listId: DEFAULT_LIST_ID,
      title: "two stars",
      priority: 2,
    });

    expect(taskPriority(t0)).toBe(0);
    expect(taskPriority(tLegacyHigh)).toBe(3);
    expect(taskPriority(t5)).toBe(5);
    expect(taskPriority(t2)).toBe(2);

    const sorted = sortTasks([t0, t2, tLegacyHigh, t5], "importance");
    expect(sorted.map((t) => t.title)).toEqual([
      "five stars",
      "legacy high",
      "two stars",
      "none",
    ]);
  });

  it("supports Trash restore, purge, emptyTrash, and 30-day retention", async () => {
    const store = createTodoStore(makeMemoryAdapter());
    await store.getState().init();

    const id1 = store.getState().addTask({ listId: DEFAULT_LIST_ID, title: "Task A" })!;
    const id2 = store.getState().addTask({ listId: DEFAULT_LIST_ID, title: "Task B" })!;
    store.getState().deleteTask(id1);
    store.getState().deleteTask(id2);

    expect(trashedTasks(store.getState().db).map((t) => t.id).sort()).toEqual(
      [id1, id2].sort(),
    );

    // Restore id1
    store.getState().restoreTask(id1);
    expect(trashedTasks(store.getState().db).map((t) => t.id)).toEqual([id2]);
    expect(
      store.getState().db.tasks.find((t) => t.id === id1)?.deletedAt,
    ).toBeUndefined();

    // Empty trash permanently hides id2 while keeping deletedAt tombstone
    store.getState().emptyTrash();
    expect(trashedTasks(store.getState().db)).toHaveLength(0);
    const t2 = store.getState().db.tasks.find((t) => t.id === id2);
    expect(t2?.deletedAt).toBeTruthy();
    expect(t2?.purged).toBe(true);

    // Expired > 30 days should not appear in trashedTasks
    const future = Date.now() + TRASH_RETENTION_MS + 1000;
    store.getState().deleteTask(id1);
    expect(trashedTasks(store.getState().db, future)).toHaveLength(0);
  });

  it("supports atomic batchComplete, batchSetPriority, batchMoveToList, and batchDelete", async () => {
    const store = createTodoStore(makeMemoryAdapter());
    await store.getState().init();

    const workId = store.getState().addList("Work")!;
    const a = store.getState().addTask({ listId: DEFAULT_LIST_ID, title: "A" })!;
    const b = store.getState().addTask({ listId: DEFAULT_LIST_ID, title: "B" })!;

    store.getState().batchSetPriority([a, b], 4);
    expect(
      store.getState().db.tasks.filter((t) => t.priority === 4),
    ).toHaveLength(2);

    store.getState().batchMoveToList([a, b], workId);
    expect(
      store.getState().db.tasks.filter((t) => t.listId === workId),
    ).toHaveLength(2);

    store.getState().batchComplete([a, b], true);
    expect(
      store.getState().db.tasks.filter((t) => t.completed),
    ).toHaveLength(2);

    store.getState().batchDelete([a, b]);
    expect(trashedTasks(store.getState().db)).toHaveLength(2);
  });
});
