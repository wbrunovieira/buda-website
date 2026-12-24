import type { Metadata } from "next";
import Link from "next/link";
import { TeamBudaLogo } from "@/components/team-buda-logo";

export const metadata: Metadata = {
  title: "Página não encontrada | Team Buda Jiu-Jitsu",
};

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-start justify-between gap-10 bg-red p-(--gutter) text-kimono">
      <TeamBudaLogo className="size-(--logo)" />
      <div>
        <h1 className="statement">Você saiu do tatame.</h1>
        <p className="mt-5 text-lg font-medium">
          Esta página não existe ou mudou de lugar.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-14 items-center rounded-full bg-kimono px-7 font-bold text-ink transition-colors duration-300 hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono"
        >
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
