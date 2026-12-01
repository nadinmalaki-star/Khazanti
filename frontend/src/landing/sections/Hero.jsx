import { c } from "../lib.js";
import { BrandMark, Cta, Screen, StatusBar } from "../components/common.jsx";
import { useLanding } from "../context.js";
import { releasedAsset } from "../assets/manifest.js";

/** Hero A (approved). Headline + CTAs never animate; only light and devices have an entrance. */
export default function Hero() {
  const { t } = useLanding();
  const mobileTop = releasedAsset("crop-business-top");
  return (
    <section className={c("hero")} data-section="hero" aria-labelledby="khz-h1" id="top">
      <div className={c("key")} aria-hidden="true" />
      <div className={c("fill")} aria-hidden="true" />
      <div className={c("vignette")} aria-hidden="true" />
      <div className={c("grain")} aria-hidden="true" />
      <div className={c("grid")}>
        <div className={c("copy")}>
          <p className={c("eyebrow in")}>{t.eyebrow}</p>
          <h1 id="khz-h1">
            {t.h1a}<br /><span className={c("soft")}>{t.h1b}</span>
          </h1>
          <p className={c("lead in d2")}>{t.lead}</p>
          <div className={c("ctas")}>
            <Cta kind="free" className={c("btn btn-primary")}>{t.start}</Cta>
            <Cta kind="login" className={c("textlink")}>{t.have}</Cta>
          </div>
          <p className={c("app-note in d4")}>
            <BrandMark kind="icon" width={23} height={22} />
            <span>{t.appNote}</span>
          </p>
        </div>

        <div className={c("visual")} role="group" aria-label={t.visualLabel}>
          <div className={c("toprow")}>
            <span className={c("mode-chip")}><i /><span>{t.chipBiz}</span></span>
            <p className={c("real")}>{t.real}</p>
          </div>
          <div className={c("phone")}>
            <span className={c("island")} aria-hidden="true" />
            <div className={c("scr")}>
              <StatusBar />
              <picture>
                {mobileTop && <source media="(max-width:767px)" srcSet={mobileTop.url} />}
                <Screen asset="screen-business-home" alt={t.altBiz} width={390} height={844} eager fetchPriority="high" />
              </picture>
            </div>
          </div>
          <figure className={c("plate")}>
            <span className={c("mode-chip")}><i /><span>{t.chipPer}</span></span>
            <Screen asset="crop-liquidity" alt={t.altPer} width={363} height={287} />
          </figure>
        </div>
      </div>
    </section>
  );
}
