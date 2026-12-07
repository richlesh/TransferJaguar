// Permission (chmod) engine for TransferJaguar (Electron main process).
//
// Applies a ChmodRequest to a set of items, optionally recursing into
// directories, against any filesystem that can be adapted to PermAdapter
// (local disk, SFTP, FTP). The change is expressed as set/clear bit masks so a
// multi-selection with differing modes only alters the bits the user decided:
//   newMode = (currentMode & ~clearBits) | setBits
// Symlinks are never followed or changed (chmod would act on the target).

import type { ChmodRequest, ChmodResult } from "../src/shared/types.js";

/** One directory child as seen by the walker. */
export interface PermChild {
  name: string;
  isDirectory: boolean;
  isSymlink: boolean;
  /** POSIX permission bits (0o7777 mask) or null when unknown. */
  mode: number | null;
}

/** The filesystem operations the engine needs. */
export interface PermAdapter {
  readdir(path: string): Promise<PermChild[]>;
  chmod(path: string, mode: number): Promise<void>;
  join(dir: string, name: string): string;
}

const ALL_BITS = 0o7777;

/** Validate a request's shape; returns an error message or null. */
export function validateChmodRequest(req: ChmodRequest): string | null {
  if (!req || typeof req.jobId !== "string" || req.jobId.length === 0) return "Invalid request.";
  if (!Array.isArray(req.items) || req.items.length === 0) return "Nothing to change.";
  const okMask = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= ALL_BITS;
  if (!okMask(req.setBits) || !okMask(req.clearBits)) return "Invalid permission bits.";
  if ((req.setBits & req.clearBits) !== 0) return "Invalid permission bits.";
  if (req.applyTo !== "all" && req.applyTo !== "files" && req.applyTo !== "dirs") return "Invalid request.";
  for (const it of req.items) {
    if (!it || typeof it.path !== "string" || it.path.length === 0 || it.path.includes("\0")) {
      return "Invalid path.";
    }
  }
  return null;
}

/**
 * Apply `req` using `adapter`. `isCanceled` is polled between entries;
 * `onProgress` receives the running count of entries processed.
 */
export async function applyPermissions(
  adapter: PermAdapter,
  req: ChmodRequest,
  isCanceled: () => boolean,
  onProgress: (done: number) => void
): Promise<ChmodResult> {
  let changed = 0;
  let failed = 0;
  let done = 0;
  let firstError: string | undefined;

  const fail = (path: string, e: unknown) => {
    failed++;
    if (!firstError) firstError = `${path}: ${e instanceof Error ? e.message : String(e)}`;
  };

  const appliesTo = (isDir: boolean) =>
    req.applyTo === "all" || (req.applyTo === "dirs" ? isDir : !isDir);

  /** Change one entry's own mode (no recursion). */
  const changeOne = async (path: string, cur: number | null): Promise<void> => {
    let base = cur;
    if (base == null) {
      // Unknown current mode: only safe when the request fixes every rwx bit.
      if (((req.setBits | req.clearBits) & 0o777) !== 0o777) {
        throw new Error("current permissions unknown; set every read/write/execute bit to change this item");
      }
      base = 0;
    }
    const next = ((base & ~req.clearBits) | req.setBits) & ALL_BITS;
    if (cur != null && next === (cur & ALL_BITS)) return; // already as requested
    await adapter.chmod(path, next);
    changed++;
  };

  const visit = async (path: string, isDir: boolean, cur: number | null): Promise<void> => {
    if (isCanceled()) return;
    const apply = appliesTo(isDir);

    // A directory the owner can't traverse must be fixed BEFORE descending;
    // otherwise change it AFTER its contents so we never lock ourselves out
    // part-way through (e.g. when removing the execute bit).
    const fixFirst = isDir && cur != null && (cur & 0o500) !== 0o500;
    if (apply && fixFirst) {
      try { await changeOne(path, cur); } catch (e) { fail(path, e); }
    }

    if (isDir && req.recursive) {
      let children: PermChild[] = [];
      try {
        children = await adapter.readdir(path);
      } catch (e) {
        fail(path, e);
      }
      for (const c of children) {
        if (isCanceled()) break;
        if (c.isSymlink) continue;
        await visit(adapter.join(path, c.name), c.isDirectory, c.mode);
      }
    }

    if (apply && !fixFirst && !isCanceled()) {
      try { await changeOne(path, cur); } catch (e) { fail(path, e); }
    }
    done++;
    onProgress(done);
  };

  for (const it of req.items) {
    if (isCanceled()) break;
    await visit(it.path, it.isDirectory, it.mode);
  }

  return { changed, failed, canceled: isCanceled(), firstError };
}
