import type { PartnerLogo } from "@/lib/types";

/** 伙伴 logo 墙：默认灰度，悬停或键盘聚焦时恢复彩色；
 *  没有 link 的伙伴只做展示，渲染成不进入 Tab 序列的 span。 */
export function PartnerWall({ partners }: { partners: PartnerLogo[] }) {
  return (
    <section className="partners" aria-labelledby="partners-heading">
      <div className="section-head">
        <p className="section-eyebrow">PARTNERS</p>
        <h2 id="partners-heading" className="section-heading">一起把事做成的伙伴</h2>
        <p className="section-lead">深色描边的伙伴可以点开合作方式；纯展示位不响应点击，也不进 Tab 序列。</p>
      </div>
      <ul className="partners__grid" data-testid="partner-wall">
        {partners.map((partner) => (
          <li className="partners__cell" key={partner.slug}>
            {partner.href ? (
              <a
                className="partner partner--linked"
                href={partner.href}
                aria-label={`${partner.name} 的合作方式，前往预约参观`}
                data-testid={`partner-link-${partner.slug}`}
              >
                <img
                  className="partner__logo"
                  src={partner.logo}
                  alt={partner.name}
                  width={132}
                  height={44}
                />
              </a>
            ) : (
              <span className="partner partner--plain" data-testid={`partner-plain-${partner.slug}`}>
                <img
                  className="partner__logo"
                  src={partner.logo}
                  alt={partner.name}
                  width={132}
                  height={44}
                />
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}