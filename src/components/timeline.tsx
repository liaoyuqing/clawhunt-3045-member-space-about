"use client";

import { useRef } from "react";
import type { TimelineNode } from "@/lib/types";

/** 发展历程：xs 纵向列表，lg 起横向排列并支持左右滚动；
 *  每个节点 tabIndex=0，读屏通过 aria-label 读出年份与标题。 */
export function Timeline({ nodes }: { nodes: TimelineNode[] }) {
  const trackRef = useRef<HTMLOListElement | null>(null);
  const nodeRefs = useRef<Array<HTMLDivElement | null>>([]);

  function focusNode(index: number) {
    const node = nodeRefs.current[index];
    if (!node) return;
    node.focus();
    if (typeof node.scrollIntoView === "function") {
      node.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const offset = event.key === "ArrowRight" ? 1 : -1;
    const next = (index + offset + nodes.length) % nodes.length;
    focusNode(next);
  }

  return (
    <section className="timeline" aria-labelledby="timeline-heading">
      <div className="section-head">
        <p className="section-eyebrow">MILESTONES</p>
        <h2 id="timeline-heading" className="section-heading">八年，一步一步搬过来的</h2>
        <p className="section-lead">按 Tab 键逐站浏览；宽屏下节点横向排开，可以左右滚动。</p>
      </div>
      <ol className="timeline__track" data-testid="timeline-track" ref={trackRef}>
        {nodes.map((node, index) => (
          <li className="timeline__item" key={node.year}>
            <div
              className="timeline__node"
              role="group"
              tabIndex={0}
              aria-label={`${node.year} 年：${node.title}。${node.description}`}
              data-testid={`timeline-node-${node.year}`}
              data-year={node.year}
              ref={(element) => { nodeRefs.current[index] = element; }}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="timeline__dot" aria-hidden="true" />
              <span className="timeline__year">{node.year}</span>
              <span className="timeline__title">{node.title}</span>
              <span className="timeline__desc">{node.description}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
