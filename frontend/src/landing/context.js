import { createContext, useContext } from "react";

/** Landing context: t (copy), lang, and the host callbacks. Kept apart from component files (react-refresh lint rule). */
export const LandingCtx = createContext(null);
export const useLanding = () => useContext(LandingCtx);
