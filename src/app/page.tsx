import Link from "next/link";

export default function HomePage() {
  return (
    <main className="home">
      <p className="section-eyebrow">HESU SPACE</p>
      <h1>合序空间</h1>
      <p>会员空间平台官网正在按模块上线，关于页已经可以访问。</p>
      <Link className="home__link" href="/about">
        查看关于我们
      </Link>
    </main>
  );
}
