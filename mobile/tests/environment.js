// The Expo test environment replaces fetch with a stub. These tests use the real API, so keep Node's.
const NativeEnvironment = require("jest-expo/src/preset/nativeEnvironment.js");

module.exports = class extends NativeEnvironment {
  async setup() {
    await super.setup();
    // signals come from inside the test's own world, which node does not accept
    this.global.nodeFetch = (url, { signal: _signal, ...init } = {}) => fetch(String(url), init);
  }
};
