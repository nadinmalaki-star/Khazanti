import { c } from "../lib.js";
import { BRAND, releasedAsset } from "../assets/manifest.js";
import { SITE } from "../config/site.config.js";
import { useLanding } from "../context.js";

/**
 * A real app screen. Refuses anything that is not a released capture (manifest status guard).
 * width/height are the CSS size at 1:1 with the app (390-px-wide viewport); the source files are 3x captures.
 */
export function Screen({ asset, alt, width, height, className, eager = false, ...rest }) {
  const a = releasedAsset(asset);
  if (!a) return null;
  return (
    <img
      className={className}
      src={a.url}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      data-real=""
      data-asset={asset}
      {...rest}
    />
  );
}

/** Official brand mark, untouched file; 12 % corner mask is applied in CSS only (Logo Rules v2.2). */
export function BrandMark({ kind = "icon", className, alt = "", width, height, eager = false }) {
  return <img className={className} src={kind === "logo" ? BRAND.logo : BRAND.icon} alt={alt} width={width} height={height} decoding="async" loading={eager ? undefined : "lazy"} />;
}

/**
 * Call-to-action. Behaviour comes from SITE.ctas; a disabled CTA (e.g. future "pro") renders nothing.
 * kind: "free" → onSignup · "login" → onLogin
 */
export function Cta({ kind, className, children }) {
  const { callbacks } = useLanding();
  const cfg = SITE.ctas[kind];
  if (!cfg || !cfg.enabled) return null;
  const run = { signup: callbacks.onSignup, login: callbacks.onLogin }[cfg.action];
  return (
    <button type="button" className={className} data-cta={kind} onClick={() => run?.()}>
      {children}
    </button>
  );
}

export function Globe() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z" />
    </svg>
  );
}

export function StatusBar() {
  return (
    <span className={c("sb")} aria-hidden="true">
      <span>9:41</span>
      <svg width="27" height="13" viewBox="0 0 27 13">
        <rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="#F2EDE2" opacity=".5" />
        <rect x="2.5" y="2.5" width="19" height="8" rx="2" fill="#F2EDE2" />
        <rect x="25" y="4.5" width="1.5" height="4" rx=".75" fill="#F2EDE2" opacity=".5" />
      </svg>
    </span>
  );
}

/** Wrap numerals/currency so bidi never reorders them. */
export const N = ({ children }) => <bdi>{children}</bdi>;
