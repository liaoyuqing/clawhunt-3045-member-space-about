import type { AboutContent } from "./types";

/** 真实接口预留：GET /api/v1/sites/{site_id}/about
 *  返回 { brand_story_html, timeline, values, partners }，本单先用 mock 数据。
 *  brand_story_html 出厂时已由服务端清洗一轮；这里故意保留两处被漏掉的注入片段，
 *  用来验证前端第二轮清洗确实生效。 */
export const mockAbout: AboutContent = {
  brandStoryHtml: [
    "<p><strong>合序空间</strong>从一个共享会议室起步，八年间陪着 100 家会员企业，走过从「找场地」到「找伙伴」的路。</p>",
    "<h3>我们相信资源在关系里流动</h3>",
    "<p>会员空间的价值不在工位数量，而在让做智能硬件的团队遇到做供应链金融的伙伴，让准备出海的企业遇到熟悉当地渠道的同行。</p>",
    "<p>于是我们把这套经验沉淀成平台：会员数据中台记住每一次需求，知识库与 SOP 工作台沉淀每一次交付，资源对接与商机流转把「认识谁」变成「能一起做什么」。</p>",
    "<h4>三个坚持</h4>",
    "<ul><li>会员数据归客户所有，私有化部署，数据主权不外包。</li>",
    "<li>每一次对接都有记录、有负责人、有下一步。</li>",
    "<li>空间是入口，服务是长期关系。</li></ul>",
    "<blockquote>把一栋楼里的人，连成一张网。</blockquote>",
    "<p>如果你也在找下一个合作伙伴，欢迎来空间坐坐，<a href='#visit'>预约参观</a>。</p>",
    "<script>window.__brandStoryInjected = true;</script>",
    "<img src='/partners/yunhe.svg' onerror='window.__brandStoryInjected = true'>",
    "<p><a href='javascript:window.__brandStoryInjected = true'>查看会员权益详情</a></p>",
  ].join(""),
  timeline: [
    { year: "2017", title: "一间会议室", description: "三位发起人租下园区里第一间会议室，开始替邻居们牵线。" },
    { year: "2018", title: "首个会员中心", description: "第一座 6000 平米的会员中心投入运营，首批 12 家企业入驻。" },
    { year: "2020", title: "会员制上线", description: "把零散的服务打包成会员权益，续约率第一次超过七成。" },
    { year: "2022", title: "资源对接台", description: "资源对接与商机流转跑通，一年促成 340 次企业间合作。" },
    { year: "2024", title: "数据中台", description: "会员数据中台与知识库上线，服务过程第一次可以被度量。" },
    { year: "2026", title: "平台化", description: "会员空间平台对外开放，100 家会员企业在同一张网上协作。" },
  ],
  values: [
    { keyword: "01", title: "会员价值优先", body: "任何一次资源对接，先问对会员有没有实际帮助，再谈平台的收入。" },
    { keyword: "02", title: "数据主权归客户", body: "系统私有化部署在客户自有云账号，平台只做工具，不做数据二房东。" },
    { keyword: "03", title: "对接有下文", body: "每一次牵线都要落到记录、负责人和下一步时间点上，不做无主介绍。" },
    { keyword: "04", title: "长期主义", body: "会员关系的周期以年计，服务设计也以年为刻度，不追单次转化。" },
    { keyword: "05", title: "场景里长产品", body: "功能从真实的服务现场长出来，先在楼层里跑通，再写进产品。" },
    { keyword: "06", title: "服务可度量", body: "响应时长、对接成功率、续约率全部上驾驶舱，用数字校准服务。" },
  ],
  partners: [
    { slug: "yunhe", name: "云和智造", logo: "/partners/yunhe.svg", href: "#visit" },
    { slug: "xingqiao", name: "星桥物流", logo: "/partners/xingqiao.svg", href: "#visit" },
    { slug: "muxi", name: "木犀设计", logo: "/partners/muxi.svg", href: null },
    { slug: "lanjing", name: "蓝鲸金融", logo: "/partners/lanjing.svg", href: "#visit" },
    { slug: "hetao", name: "禾桃农业", logo: "/partners/hetao.svg", href: null },
    { slug: "zhiyuan", name: "知源咨询", logo: "/partners/zhiyuan.svg", href: null },
  ],
};

/** 接口桩：契约与真实接口一致，切到真实接口时只替换函数体。 */
export async function fetchAboutContent(): Promise<AboutContent> {
  return mockAbout;
}