import { c, useInViewAttr } from "../lib.js";
import { Screen } from "../components/common.jsx";
import { useLanding } from "../context.js";

/**
 * 05 · Business — build refinement: "report wall" instead of bento cards. The P&L is the hero of the section
 * at 1.3× (sources are 3× captures, so it stays sharp); sale→stock on one side, break-even + export on the other,
 * each tied to its label by a gold hairline, on a quiet ledger-ruled ground. No card boxes.
 */
export default function Business() {
  const { t } = useLanding();
  const ref = useInViewAttr();
  return (
    <section className={c("sec sec-wall")} id="business" data-section="business" aria-labelledby="khz-biz-h" ref={ref}>
      <div className={c("wall-head reveal")}>
        <p className={c("eyebrow")}>{t.bEy}</p>
        <h2 id="khz-biz-h">{t.bH}</h2>
        <p className={c("lead")}>{t.bL}</p>
      </div>
      <div className={c("wall")}>
        <div className={c("wall-col wall-side")}>
          <div className={c("wall-label")}><b>{t.b1h}</b><span>{t.b1}</span></div>
          <figure className={c("shot")}><Screen asset="sec-business-sale" alt={t.aSale} width={363} height={223} /></figure>
          <figure className={c("shot")}><Screen asset="sec-inventory" alt={t.aInv} width={363} height={313} /></figure>
        </div>
        <div className={c("wall-col wall-main")}>
          <div className={c("wall-label center")}><b>{t.b2h}</b><span>{t.b2}</span></div>
          <figure className={c("shot shot-xl")}><Screen asset="crop-pnl" alt={t.aPnl} width={472} height={318} /></figure>
        </div>
        <div className={c("wall-col wall-side")}>
          <div className={c("wall-label")}><b>{t.b3h}</b><span>{t.b3}</span></div>
          <figure className={c("shot")}><Screen asset="crop-breakeven" alt={t.aBe} width={363} height={192} /></figure>
          <div className={c("wall-label")}><b>{t.b4h}</b><span>{t.b4}</span></div>
          <ul className={c("fmt")} aria-hidden="true">
            <li>.xlsx<small>{t.b4a}</small></li>
            <li>.csv<small>{t.b4b}</small></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
