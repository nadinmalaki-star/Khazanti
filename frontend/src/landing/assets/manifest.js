// Asset manifest — every product image on the landing must be listed here (Pro-ready guard).
// status: "released" = genuine capture of the live app (may render) · "concept" = mock/render/future (never rendered as UI).
// URLs come from Vite (hashed, cacheable under /assets/ in production).
const files = import.meta.glob("./*.{webp,png}", { eager: true, query: "?url", import: "default" });
const url = (name) => files[`./${name}`];
const REC = "khznti ads/motion/public/rec";

const ENTRIES = {
  "screen-business-home": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_home/0000`, note: "avatar initials removed" },
  "crop-business-top": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_home/0000` },
  "crop-liquidity": { status: "released", app: "web", mode: "personal", src: `${REC}/per_v_home/0000`, note: "crop below the overdue banner" },
  "scr-personal-spending": { status: "released", app: "web", mode: "personal", src: `${REC}/per_v_home/0075` },
  // Business-mode overview (modes section): general screens only; sale/inventory detail lives in section 05
  "scr-biz-ledger": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_home/0045`, note: "crop: category details + business ledger" },
  "scr-biz-board": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_reports/0017`, note: "crop: monthly reports + «لوحة سريعة – هذا الشهر»" },
  "scr-wallets-1": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_wallets/0017` },
  "scr-wallets-2": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_wallets/0022` },
  "scr-wallets-3": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_wallets/0033` },
  "sec-vaults": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_wallets/0017` },
  "sec-currency-balances": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_wallets/0017` },
  "sec-transfer": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_wallets/0033` },
  "sec-add-debt": { status: "released", app: "web", mode: "business", src: `${REC}/feat_debt/0010` },
  "sec-debts": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_debts/0020` },
  "crop-debt-settle": { status: "released", app: "web", mode: "business", src: `${REC}/feat_debt/0057` },
  "sec-debt-partial": { status: "released", app: "web", mode: "business", src: `${REC}/feat_debt2/0013` },
  "sec-business-sale": { status: "released", app: "web", mode: "business", src: `${REC}/biz_s1_cash_sale/0060` },
  "sec-inventory": { status: "released", app: "web", mode: "business", src: `${REC}/feat_inv/0061` },
  "crop-pnl": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_reports/0063` },
  "crop-breakeven": { status: "released", app: "web", mode: "business", src: `${REC}/biz_v_reports/0063` },
  "sec-new-entry": { status: "released", app: "web", mode: "personal", src: `${REC}/per_x1_coffee/0030` },
};

export const ASSETS = Object.fromEntries(Object.entries(ENTRIES).map(([id, e]) => [id, { ...e, url: url(`${id}.webp`) }]));

export const BRAND = {
  // Official files, untouched. Displayed with a 12 % corner mask (Logo Rules v2.2) — never saved as a rounded copy.
  logo: url("khznti-logo-official.png"),        // full logo, ≥ 128 px only
  icon: url("khznti-app-icon-official.webp"),   // app icon, < 128 px
};

/** Returns the asset entry if it may render as product UI, otherwise null (and warns). */
export function releasedAsset(id) {
  const a = ASSETS[id];
  if (!a || a.status !== "released" || !a.url) {
    if (typeof console !== "undefined") console.warn("[assets] blocked non-released asset:", id);
    return null;
  }
  return a;
}
