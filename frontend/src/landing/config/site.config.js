// KHZNTI Landing V2 — site configuration (Pro-ready, nothing of Pro is shown today).
// Purpose: future tiers, sections and offers are added by CONFIG + CONTENT, not by rebuilding the page.
// Rules encoded here: no Pro section renders while plans.pro.enabled === false; pricing renders only when
// pricing.approved === true AND it has plans; concept artwork can never render as product UI.

export const SITE = {
  // ── plans: Free is the only public offer today ──────────────────────────────
  plans: {
    free: { enabled: true,  cta: "free" },          // «ابدأ مجانًا» → onSignup()
    pro:  { enabled: false, cta: "pro" },           // future: KHZNTI Pro (incl. Desktop Pro, Mobile Pro). No dates, no prices.
  },

  // ── CTAs: every button declares data-cta; behaviour lives here, not in markup ──
  ctas: {
    free:  { action: "signup", enabled: true },     // maps to the app's existing onSignup()
    login: { action: "login",  enabled: true },     // maps to onLogin()
    pro:   { action: "proInterest", enabled: false }, // future Pro CTA (e.g. waitlist / upgrade). Not rendered.
  },

  // ── section registry: order + visibility. Reordering = editing this list. ──
  // `when` gates a section on another flag; sections without markup are slots for the future.
  sections: [
    { id: "hero",      enabled: true,  nav: false },
    { id: "modes",     enabled: true,  nav: "nav2" },
    { id: "liquidity", enabled: true },
    { id: "debts",     enabled: true },
    { id: "business",  enabled: true },
    { id: "pro",       enabled: false, when: "plans.pro.enabled", slot: true },  // future: KHZNTI Pro overview
    { id: "compare",   enabled: false, when: "plans.pro.enabled", slot: true },  // future: Free vs Pro table (data-driven)
    { id: "pricing",   enabled: false, when: "pricing.approved",  slot: true },  // future: plans & billing options
    { id: "how",       enabled: true,  nav: "nav1" },
    { id: "faq",       enabled: true,  nav: "nav3" },
    { id: "start",     enabled: true },
  ],

  // ── pricing: empty until approved. The page never invents numbers. ──
  pricing: { approved: false, currency: null, plans: [] },

  // ── comparison: rows are features with per-plan availability; empty until Pro is real ──
  compare: { rows: [] },     // e.g. { key: "multiCurrency", free: true, pro: true } — filled only from shipped features

  // ── assets: only released product UI may render ──
  assets: { policy: "released-only" },
};

// helper used by the page
export const get = (path, obj = SITE) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
export const isOn = (s) => s.enabled && (!s.when || !!get(s.when));
