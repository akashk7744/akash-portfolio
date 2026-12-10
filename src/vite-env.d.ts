/// <reference types="vite/client" />

/** URL of rapier's .wasm binary in production builds; null on the dev server.
    Provided by the rapier-wasm-asset plugin in vite.config.ts. */
declare module 'virtual:rapier-wasm-url' {
  const url: string | null;
  export default url;
}
