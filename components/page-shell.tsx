import type { ReactNode } from "react";

type PageShellProps = {
  title?: string;
  intro?: string;
  children: ReactNode;
};

export function PageShell({ title, intro, children }: PageShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10 sm:px-10">
      {(title || intro) && (
        <header className="mb-12 max-w-2xl">
          {title ? <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">{title}</h1> : null}
          {intro ? <p className="mt-4 text-lg leading-8 text-zinc-600">{intro}</p> : null}
        </header>
      )}
      {children}
    </main>
  );
}
