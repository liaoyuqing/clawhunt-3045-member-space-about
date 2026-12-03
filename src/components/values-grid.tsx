import type { ValueCard } from "@/lib/types";

/** 价值观卡片：lg 三列、sm 两列、xs 单列。 */
export function ValuesGrid({ values }: { values: ValueCard[] }) {
  return (
    <section className="values" aria-labelledby="values-heading">
      <div className="section-head">
        <p className="section-eyebrow">WHAT WE HOLD</p>
        <h2 id="values-heading" className="section-heading">我们坚持的六件事</h2>
        <p className="section-lead">写在墙上，也写在每一次对接的流程里。</p>
      </div>
      <ul className="values__grid" data-testid="values-grid">
        {values.map((value) => (
          <li className="value-card" key={value.keyword}>
            <span className="value-card__index" aria-hidden="true">{value.keyword}</span>
            <h3 className="value-card__title">{value.title}</h3>
            <p className="value-card__body">{value.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
