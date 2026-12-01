import { useRef, useState } from "react";
import { c, useActiveStep, useInViewAttr } from "../lib.js";
import { Screen } from "../components/common.jsx";
import { useLanding } from "../context.js";

/**
 * Business mode is shown as an overview, feature by feature: every claim sits next to the real screen that proves it.
 * Crops are untouched captures of the live app (see assets/manifest.js); nothing here is a mock.
 */
// Overview only (general screens). The detailed sale / inventory / P&L / break-even screens live in section 05,
// so no product screen appears twice on the page.
const BIZ_STORY = [
  { k: "mB1", asset: "scr-biz-ledger", alt: "aBizLedger", w: 390, h: 547 },
  { k: "mB2", asset: "scr-biz-board", alt: "aBizBoard", w: 390, h: 526 },
];

const MODES = [
  { id: "p", tab: "mTabP", asset: "scr-personal-spending", alt: "aModeP", cap: "cModeP", start: ["mP1", "mP2"], end: ["mP3"] },
  { id: "b", tab: "mTabB", cap: "cModeB", story: BIZ_STORY },
];

/**
 * Desktop: the feature list scrolls past a sticky stage; the feature crossing the middle of the viewport is "active"
 * and its screen cross-fades in. Mobile/tablet: no pinning — each feature is followed by its own screen.
 */
function Story({ mode }) {
  const { t } = useLanding();
  const steps = useRef([]);
  const active = useActiveStep(steps);   // nearest the viewport centre; correct forwards, backwards and after tab switches
  return (
    <>
      <div className={c("story-col")}>
        <ol className={c("story-steps")}>
          {mode.story.map((s, i) => (
            <li key={s.k} ref={(el) => (steps.current[i] = el)} data-step={i} className={c(i === active && "on")} aria-current={i === active ? "step" : undefined}>
              <span className={c("k")}>{`0${i + 1}`}</span>
              <b>{t[s.k + "h"]}</b>
              <span>{t[s.k]}</span>
              <figure className={c("story-m")}>
                <Screen asset={s.asset} alt={t[s.alt]} width={s.w} height={s.h} />
              </figure>
            </li>
          ))}
        </ol>
        <p className={c("story-cap")}>{t[mode.cap]}</p>
      </div>
      <div className={c("stagebox story-stage")}>
        <span className={c("mode-word")} aria-hidden="true">{t[mode.tab]}</span>
        <div className={c("sheet story-sheet")} data-active={active}>
          {mode.story.map((s, i) => (
            <div key={s.k} className={c("story-scr", i === active && "on")} data-shot={i} aria-hidden={i !== active}>
              <Screen asset={s.asset} alt={t[s.alt]} width={s.w} height={s.h} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/** 02 · One account, two modes — engraved word + frameless real screen, swapped by WAI-ARIA tabs. */
export default function Modes() {
  const { t } = useLanding();
  const [mode, setMode] = useState("p");
  const tabs = useRef([]);
  const ref = useInViewAttr();
  const select = (i, focus) => { setMode(MODES[i].id); if (focus) tabs.current[i]?.focus(); };
  const onKey = (e) => {
    const cur = MODES.findIndex((m) => m.id === mode);
    const map = { ArrowLeft: 1, ArrowRight: 1, Home: "first", End: "last" };
    if (!(e.key in map)) return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? MODES.length - 1 : (cur + 1) % MODES.length;
    select(next, true);
  };
  return (
    <section className={c("sec sec-modes")} id="modes" data-section="modes" aria-labelledby="khz-modes-h" ref={ref}>
      <div className={c("sec-head center reveal")}>
        <p className={c("eyebrow")}>{t.mEy}</p>
        <h2 id="khz-modes-h">{t.mH}</h2>
        <p className={c("lead")}>{t.mL}</p>
      </div>
      <div className={c("mode-tabs")} role="tablist" aria-label={t.mTabsLabel} onKeyDown={onKey}>
        {MODES.map((m, i) => (
          <button
            key={m.id}
            ref={(el) => (tabs.current[i] = el)}
            role="tab"
            id={`khz-tab-${m.id}`}
            aria-selected={mode === m.id}
            aria-controls={`khz-panel-${m.id}`}
            tabIndex={mode === m.id ? 0 : -1}
            onClick={() => select(i)}
          >
            <span>{t[m.tab]}</span>
          </button>
        ))}
      </div>
      {MODES.map((m) => (
        <div key={m.id} className={c("mode-panel", m.story && "story")} id={`khz-panel-${m.id}`} role="tabpanel" aria-labelledby={`khz-tab-${m.id}`} hidden={mode !== m.id}>
          {m.story ? (
            mode === m.id && <Story mode={m} />
          ) : (
            <>
              <ul className={c("callouts start")}>
                {m.start.map((k) => <li key={k}><b>{t[k + "h"]}</b><span>{t[k]}</span></li>)}
              </ul>
              <div className={c("stagebox")}>
                {/* supporting visual only: sits behind the opaque screen, never over the product UI */}
                <span className={c("mode-word")} aria-hidden="true">{t[m.tab]}</span>
                <div className={c("sheet")}>
                  <div className={c("sheet-scr")}>
                    <Screen asset={m.asset} alt={t[m.alt]} width={390} height={844} />
                  </div>
                </div>
              </div>
              <ul className={c("callouts end")}>
                {m.end.map((k) => <li key={k}><b>{t[k + "h"]}</b><span>{t[k]}</span></li>)}
                <li className={c("cap")}>{t[m.cap]}</li>
              </ul>
            </>
          )}
        </div>
      ))}
    </section>
  );
}
