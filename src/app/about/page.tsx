import type { Metadata } from "next";
import { BrandStory } from "@/components/brand-story";
import { PartnerWall } from "@/components/partner-wall";
import { Timeline } from "@/components/timeline";
import { ValuesGrid } from "@/components/values-grid";
import { VisitCta } from "@/components/visit-cta";
import { fetchAboutContent } from "@/lib/mock-api";
import { sanitizeRichText } from "@/lib/sanitize";
import "./about.css";

/** 静态生成：构建期渲染一次，之后按小时增量再生成。 */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "关于我们",
  description: "合序空间的品牌故事、发展历程、价值观与合作伙伴，以及参观预约入口。",
};

export default async function AboutPage() {
  const content = await fetchAboutContent();
  const brandStoryHtml = sanitizeRichText(content.brandStoryHtml);

  return (
    <main className="about">
      <header className="about__masthead">
        <p className="about__eyebrow">HESU SPACE · 会员空间平台</p>
        <h1 className="about__title">把一栋楼里的人，连成一张网</h1>
        <p className="about__lede">
          我们不是场地运营方。我们把会员企业的需求、资源与商机放进同一套系统，让认识的人真正一起做成事。
        </p>
      </header>

      <div className="about__body">
        <section className="story" aria-labelledby="story-heading">
          <div className="section-head">
            <p className="section-eyebrow">OUR STORY</p>
            <h2 id="story-heading" className="section-heading">品牌故事</h2>
          </div>
          <BrandStory html={brandStoryHtml} />
        </section>

        <Timeline nodes={content.timeline} />
        <ValuesGrid values={content.values} />
        <PartnerWall partners={content.partners} />
      </div>

      <VisitCta />
    </main>
  );
}
