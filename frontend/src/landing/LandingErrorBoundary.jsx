import { Component } from "react";

/**
 * Wraps the lazily loaded landing in the host app. If the landing chunk fails (e.g. first-ever visit while offline —
 * the service worker only precaches assets referenced by index.html), the host renders its own minimal fallback
 * with Login / Signup so returning users are never blocked.
 */
export default class LandingErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { if (typeof console !== "undefined") console.warn("[landing] failed to load:", err); }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children; }
}
