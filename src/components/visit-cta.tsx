"use client";

import { useState } from "react";
import { Button, Input } from "tdesign-react";

/** 页面底部引导参观预约。第一版不接后端，提交后只在本地给出确认文案。
 *  每个字段用原生 label 包住 TDesign Input，读屏能拿到字段名。 */
export function VisitCta() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [visitDate, setVisitDate] = useState("");

  const complete = name.trim().length > 0 && company.trim().length > 0 && visitDate.trim().length > 0;

  function submitVisit(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!complete) return;
    setSent(true);
  }

  return (
    <section className="visit" id="visit" aria-labelledby="visit-heading">
      <div className="visit__inner">
        <p className="section-eyebrow">COME BY</p>
        <h2 id="visit-heading" className="visit__heading">来看看这栋楼里正在发生什么</h2>
        <p className="visit__lead">工作日下午 14:00 到 17:00 开放参观，一次大约四十分钟，会有会员成功案例的现场讲解。</p>

        {!open && !sent ? (
          <Button
            className="visit__trigger"
            theme="primary"
            size="large"
            data-testid="visit-open"
            onClick={() => setOpen(true)}
          >
            预约参观
          </Button>
        ) : null}

        {open && !sent ? (
          <form className="visit__form" data-testid="visit-form" onSubmit={submitVisit}>
            <label className="visit__field">
              <span className="visit__field-label">姓名</span>
              <Input
                value={name}
                onChange={(value) => setName(String(value))}
                data-testid="visit-name"
              />
            </label>
            <label className="visit__field">
              <span className="visit__field-label">企业</span>
              <Input
                value={company}
                onChange={(value) => setCompany(String(value))}
                data-testid="visit-company"
              />
            </label>
            <label className="visit__field">
              <span className="visit__field-label">希望到访日期</span>
              <Input
                value={visitDate}
                onChange={(value) => setVisitDate(String(value))}
                data-testid="visit-date"
              />
            </label>
            <div className="visit__actions">
              <Button theme="primary" disabled={!complete} data-testid="visit-submit" onClick={() => submitVisit()}>
                提交预约
              </Button>
              <Button theme="default" variant="outline" onClick={() => setOpen(false)} data-testid="visit-cancel">
                先看看别的
              </Button>
            </div>
          </form>
        ) : null}

        {sent ? (
          <p className="visit__done" data-testid="visit-done" role="status">
            已收到参观预约，我们会在一个工作日内确认时间与接待同事。
          </p>
        ) : null}
      </div>
    </section>
  );
}
