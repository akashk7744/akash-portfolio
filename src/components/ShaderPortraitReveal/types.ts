/** Cursor position in uv space, plus whether the reveal is currently held.

   Lives in its own module so the lightweight wrapper and the three.js scene can
   share the shape without either importing the other at runtime. */
export type PointerState = { x: number; y: number; active: boolean };
