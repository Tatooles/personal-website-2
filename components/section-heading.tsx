type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="mb-6 max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">{title}</h2>
      {description ? <p className="mt-3 text-base leading-7 text-zinc-600">{description}</p> : null}
    </div>
  );
}
