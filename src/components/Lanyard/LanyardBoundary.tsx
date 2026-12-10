import { Component, type ReactNode } from 'react';

/* The badge is decoration, so if anything in it fails - a chunk or the model
   not arriving, WebGL refusing a context, the physics engine not starting - it
   should take only itself down. r3f rethrows errors from inside the canvas into
   the React tree, and with nothing above to catch them they would unmount the
   whole page. This renders nothing instead, which is exactly the hero the site
   already shows wherever the badge isn't loaded. */
export default class LanyardBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.warn('Lanyard failed; the hero carries on without it.', error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
