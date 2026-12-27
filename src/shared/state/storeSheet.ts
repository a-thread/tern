let open = false;

/** The store's payment sheet is up, which Android reports as the app leaving the front. */
export const StoreSheet = {
  isOpen: () => open,
  async during<T>(work: () => Promise<T>): Promise<T> {
    open = true;
    try {
      return await work();
    } finally {
      open = false;
    }
  },
};
