import type { ReactNode } from "react";
import { GOOGLE_MAPS, HOURS, INSTAGRAM, WAZE } from "@/lib/place";
import { whatsapp } from "@/lib/whatsapp";
import { FooterBelt } from "./footer-belt";
import { GoogleMapsIcon, Icon, Patch, WazeIcon, WhatsAppIcon } from "./icons";

const BELTS = [
  "bg-kimono",
  "bg-[#1f56b8]",
  "bg-[#5b2a86]",
  "bg-[#5a3218]",
  "bg-ink",
];

const SHOTS = ["podio", "emblema", "abraco", "medalha", "turma", "imperio"].map(
  (name) => `/local/galeria/${name}-mini.webp`,
);

const FOCUS =
  "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono";

/** Closes on the colour, the letters and the belt the page opened with. */
export function SiteFooter() {
  return (
    <footer id="rodape" className="relative overflow-hidden bg-red text-kimono">
      {/* Red gi cloth. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[url(/brand/gi-weave.webp)] bg-size-[12rem] opacity-55 mix-blend-multiply"
      />
      {/* White to black: the whole road, in order. */}
      <div aria-hidden className="relative flex h-3 wide:h-4">
        {BELTS.map((belt) => (
          <span key={belt} className={`flex-1 ${belt}`} />
        ))}
      </div>

      <div className="relative px-(--gutter) pt-10 wide:pt-[clamp(2rem,3.6vw,4.5rem)]">
        <div className="flex flex-col gap-6 wide:flex-row wide:items-end wide:justify-between wide:gap-10">
          <h2 className="statement wide:text-[min(6.8vw,14svh)] short:text-[4.9vw]">
            Falta você
            <br className="short:hidden" /> no tatame.
          </h2>
          <a
            href={whatsapp("Oi, Buda! Vim pelo site e quero treinar.")}
            target="_blank"
            rel="noopener noreferrer"
            className={`group flex shrink-0 items-center gap-4 self-start whitespace-nowrap rounded-full bg-kimono py-2 pr-7 pl-2 text-ink transition-colors duration-500 hover:bg-white wide:self-auto wide:pr-10 ${FOCUS}`}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[#25d366] text-white wide:size-[clamp(4rem,6vw,7rem)] short:size-14">
              <WhatsAppIcon className="size-[54%] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 group-hover:-rotate-12 motion-reduce:transition-none" />
            </span>
            <span>
              <span className="subhead block">Fale com o Buda</span>
              <span className="mt-1 block font-medium wide:text-[max(1rem,1.2vw)]">
                (24) 98821-0488
              </span>
            </span>
          </a>
        </div>

        <div className="mt-10 grid gap-x-[clamp(1.5rem,2.6vw,3.5rem)] gap-y-9 wide:mt-[clamp(2rem,3.6vw,4.5rem)] wide:grid-cols-[1fr_1.15fr_1fr]">
          <Column title="Escolha a turma" patch="gi">
            <Row
              icon={<Icon name="smile" />}
              href={whatsapp("Oi, Buda! Quero saber da turma infantil.")}
            >
              Infantil
            </Row>
            <Row
              icon={<Icon name="ponytail" />}
              href={whatsapp("Oi, Buda! Quero saber da turma feminina.")}
            >
              Feminina
            </Row>
            <Row
              icon={<Icon name="team" />}
              href={whatsapp(
                "Oi, Buda! Quero saber da turma para todos os níveis.",
              )}
            >
              Todos os níveis
            </Row>
          </Column>

          <Column title="Venha treinar" patch="pin">
            <Row icon={<Icon name="clock" />}>{HOURS}</Row>
            <Row icon={<Icon name="pin" />}>
              <address className="not-italic">
                Können, Estrada da Independência, 27
              </address>
            </Row>
            <li className="flex flex-wrap gap-x-4 border-t-2 border-kimono/28">
              <a
                href={WAZE}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir a rota no Waze"
                className={`group flex min-h-12 flex-auto items-center gap-3 font-semibold whitespace-nowrap underline-offset-4 hover:underline ${FOCUS}`}
              >
                <Badge>
                  <WazeIcon className="size-5" />
                </Badge>
                Waze
              </a>
              <a
                href={GOOGLE_MAPS}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir a rota no Google Maps"
                className={`group flex min-h-12 flex-auto items-center gap-3 font-semibold whitespace-nowrap underline-offset-4 hover:underline ${FOCUS}`}
              >
                <Badge>
                  <GoogleMapsIcon className="size-5" />
                </Badge>
                Google Maps
              </a>
            </li>
          </Column>

          <Column title="Siga a equipe" patch="photos">
            <li className="border-t-2 border-kimono/28 pt-3">
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className={`group block ${FOCUS}`}
              >
                <span className="grid grid-cols-6 gap-1.5">
                  {SHOTS.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={src}
                      src={src}
                      alt=""
                      width={240}
                      height={320}
                      loading="lazy"
                      className="aspect-3/4 w-full object-cover transition-[translate] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1 motion-reduce:transition-none"
                    />
                  ))}
                </span>
                <span className="mt-3 flex items-center gap-3 font-semibold">
                  <Icon name="instagram" />
                  <span className="flex-1">@teambudajj_oficial</span>
                  <Out />
                </span>
              </a>
            </li>
          </Column>
        </div>

        <div className="mt-8 flex items-center justify-between gap-6 font-medium wide:mt-[clamp(1.5rem,2.6vw,3rem)]">
          <p>© 2026 Team Buda Jiu-Jitsu</p>
          <a
            href="#inicio"
            className={`group flex items-center gap-3 font-semibold ${FOCUS}`}
          >
            <span className="not-wide:sr-only">Voltar ao início</span>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1 motion-reduce:transition-none">
              <Icon name="up" className="size-5" />
            </span>
          </a>
        </div>
      </div>

      <div className="relative mt-5">
        <p aria-hidden className="footer-name select-none">
          <span>BUDA</span>
        </p>
        <FooterBelt />
      </div>
    </footer>
  );
}

function Column({
  title,
  patch,
  children,
}: {
  title: string;
  patch: "gi" | "pin" | "photos";
  children: ReactNode;
}) {
  return (
    <section>
      <h3 className="subhead mb-4 flex items-center gap-3">
        <Patch name={patch} className="size-12 text-red" />
        {title}
      </h3>
      <ul className="wide:text-[max(1rem,1.1vw)]">{children}</ul>
    </section>
  );
}

function Row({
  icon,
  href,
  children,
}: {
  icon: ReactNode;
  href?: string;
  children: ReactNode;
}) {
  const inside = (
    <>
      {icon}
      <span className="min-w-0 flex-1">{children}</span>
    </>
  );
  return (
    <li>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`footer-row group ${FOCUS}`}
        >
          {inside}
          <Out />
        </a>
      ) : (
        <div className="footer-row">{inside}</div>
      )}
    </li>
  );
}

/** Leaves the site: the arrow steps out on hover. */
function Out() {
  return (
    <Icon
      name="out"
      className="size-5 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-1 group-hover:-translate-y-1 motion-reduce:transition-none"
    />
  );
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-8 place-items-center rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 motion-reduce:transition-none">
      {children}
    </span>
  );
}
