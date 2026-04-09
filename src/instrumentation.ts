export async function register() {
  // Node.js 22 ships an experimental localStorage that Next.js activates but
  // leaves uninitialized (no --localstorage-file path). next-auth v4 calls
  // localStorage.getItem() on the server side which throws. Replace it with a
  // simple in-memory store so SSR works correctly.
  const g = global as typeof globalThis & { localStorage?: Storage };
  if (g.localStorage !== undefined) {
    const store: Record<string, string> = {};
    g.localStorage = {
      getItem: (key) => store[key] ?? null,
      setItem: (key, value) => { store[key] = String(value); },
      removeItem: (key) => { delete store[key]; },
      clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
      key: (index) => Object.keys(store)[index] ?? null,
      get length() { return Object.keys(store).length; },
    };
  }
}
