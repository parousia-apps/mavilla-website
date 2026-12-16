import Image from "next/image";

type Props = { title: React.ReactNode; lede?: React.ReactNode; image: string; alt: string; crumb?: string; children?: React.ReactNode };

export default function PageHero({ title, lede, image, alt, children }: Props) {
  return (
    <section className="page-hero ink">
      <div className="bg">
        <Image src={image} alt={alt} fill priority sizes="100vw" data-parallax="8" style={{ transform: "scale(1.18)" }} />
      </div>
      <div className="wrap">
        <h1 style={{ fontSize: "var(--t-hero)", lineHeight: 0.98, maxWidth: "16ch" }} data-split="now">
          {title}
        </h1>
        {lede && (
          <p className="lede" style={{ marginTop: 28, maxWidth: "54ch", color: "var(--on-ink)" }} data-reveal data-delay="0.6">
            {lede}
          </p>
        )}
        {children}
      </div>
      <span className="scroll-cue" aria-hidden="true" />
    </section>
  );
}
