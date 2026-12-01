import { useRef } from "react";
import { c, useActiveStep, useInViewAttr } from "../lib.js";
import { Screen } from "../components/common.jsx";
import { useLanding } from "../context.js";

const STEPS = [
  { n: "1", h: "l1h", p: "l1", crop: "sec-vaults", alt: "aVaults", w: 363, hgt: 353, shot: "scr-wallets-1" },
  { n: "2", h: "l2h", p: "l2", crop: "sec-currency-balances", alt: "aCur", w: 363, hgt: 320, shot: "scr-wallets-2" },
  { n: "3", h: "l3h", p: "l3", crop: "sec-transfer", alt: "aTransfer", w: 363, hgt: 223, shot: "scr-wallets-3" },
];

/**
 * 03 · Liquidity — the signature transition: the device rises from the horizon as the section enters
 * (CSS scroll-driven, IO fallback), then stays pinned while the app screen advances with the reading.
 */
export default function Liquidity() {
  const { t } = useLanding();
  const stepsRef = useRef([]);
  const active = STEPS[useActiveStep(stepsRef)].n;   // shared with the business overview: robust to fast/backward scrolling
  const ref = useInViewAttr("0px 0px -25% 0px");
  return (
    <section className={c("sec sec-scrolly")} id="liquidity" data-section="liquidity" aria-labelledby="khz-liq-h" ref={ref}>
      <span className={c("horizon-line")} aria-hidden="true" />
      <div className={c("scrolly")}>
        <div className={c("scrolly-text")}>
          <div className={c("reveal")}>
            <p className={c("eyebrow")}>{t.lEy}</p>
            <h2 id="khz-liq-h">{t.lH}</h2>
            <p className={c("lead")}>{t.lL}</p>
          </div>
          <ol className={c("scrolly-steps")}>
            {STEPS.map((s, i) => (
              <li key={s.n} data-step={s.n} className={c(active === s.n && "active")} ref={(el) => (stepsRef.current[i] = el)} aria-current={active === s.n ? "step" : undefined}>
                <span className={c("k")}>0{s.n}</span>
                <b>{t[s.h]}</b>
                <span>{t[s.p]}</span>
                <figure className={c("m-shot")}>
                  <Screen asset={s.crop} alt={t[s.alt]} width={s.w} height={s.hgt} />
                </figure>
              </li>
            ))}
          </ol>
        </div>
        <div className={c("scrolly-stage")} aria-hidden="true">
          <div className={c("stage-inner")}>
            <div className={c("stage-meta")}>
              <span className={c("dots")}>{STEPS.map((s) => <i key={s.n} className={c(active === s.n && "on")} />)}</span>
              <span>{t.cScrolly}</span>
            </div>
            <div className={c("dev")}>
              <span className={c("dev-island")} />
              <div className={c("dev-scr stack")}>
                {STEPS.map((s) => (
                  <Screen key={s.n} asset={s.shot} alt="" width={390} height={844} className={c(active === s.n && "on")} data-shot={s.n} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
