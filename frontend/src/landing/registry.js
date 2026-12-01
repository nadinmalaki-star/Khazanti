import Hero from "./sections/Hero.jsx";
import Modes from "./sections/Modes.jsx";
import Liquidity from "./sections/Liquidity.jsx";
import Debts from "./sections/Debts.jsx";
import Business from "./sections/Business.jsx";
import { How, Faq, FinalCta } from "./sections/Closing.jsx";

/**
 * Section registry. `null` = reserved slot (Pro, Free-vs-Pro comparison, pricing): no component, no markup,
 * nothing rendered until it exists AND its config flag is on. Order and visibility come from SITE.sections.
 */
export const REGISTRY = {
  hero: Hero, modes: Modes, liquidity: Liquidity, debts: Debts, business: Business,
  pro: null, compare: null, pricing: null,
  how: How, faq: Faq, start: FinalCta,
};
