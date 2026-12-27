import type { TernExport } from './models/ternExport';

export type ImportOptions = {
  /** Leave settings as they are. Otherwise the file's replace them on the phone. */
  keepSettings?: boolean;
};

/** Whole-account operations: a copy of your data, and erasing it. */
export interface DataRepository {
  exportAll(): Promise<TernExport>;
  /** Erases everything Tern stores for the account. The login itself is kept. */
  deleteAll(): Promise<void>;
  /** Deletes the account itself, and with it everything stored for it. */
  deleteAccount(): Promise<void>;
  /** Merges, keeping existing rows; resolves to rows added. An account import always keeps its own settings. */
  importAll?(copy: TernExport, options?: ImportOptions): Promise<number>;
}
