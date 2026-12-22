// The keychain, but in memory. Everything else, including the network, is real.
const mockStore = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItem: (k: string) => mockStore.get(k) ?? null,
  setItem: (k: string, v: string) => void mockStore.set(k, v),
  getItemAsync: async (k: string) => mockStore.get(k) ?? null,
  setItemAsync: async (k: string, v: string) => void mockStore.set(k, v),
  deleteItemAsync: async (k: string) => void mockStore.delete(k),
}));

// the sign-in library is a native es module, and importing react-native from one touches every
// export, including native modules that have no test double
jest.mock("react-native/Libraries/TurboModule/TurboModuleRegistry", () => {
  const actual = jest.requireActual("react-native/Libraries/TurboModule/TurboModuleRegistry");
  return { ...actual, getEnforcing: (name: string) => actual.get(name) ?? { getConstants: () => ({}) } };
});
jest.spyOn(console, "warn").mockImplementation(() => {}); // deprecation notices from the same exports
jest.mock("expo-location", () => ({ getForegroundPermissionsAsync: async () => ({ granted: false }) }));
jest.mock("expo-crypto", () => ({ randomUUID: () => jest.requireActual("node:crypto").randomUUID() }));
