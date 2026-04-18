import Link from "next/link";

type ContentCardProps = {
  href: string;
  title: string;
  summary: string;
  meta: string;
};

export function ContentCard({ href, title, summary, meta }: ContentCardProps) {
  return (
    <article className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-200/60">
      <p className="text-sm text-zinc-500">{meta}</p>
      <h3 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">
        <Link
          href={href}
          className="underline decoration-zinc-300 underline-offset-4 hover:text-zinc-700 hover:decoration-zinc-700"
        >
          {title}
        </Link>
      </h3>
      <p className="mt-3 text-base leading-7 text-zinc-600">{summary}</p>
    </article>
  );
}
