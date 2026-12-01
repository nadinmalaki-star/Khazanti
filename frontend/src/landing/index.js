// Portable unit: copy src/landing/ into the app later and lazy-load it:
//   const LandingV2 = lazy(() => import("./landing"));
export { default } from "./LandingV2.jsx";
export { default as LandingErrorBoundary } from "./LandingErrorBoundary.jsx";
