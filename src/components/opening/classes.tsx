import { whatsapp } from "@/lib/whatsapp";

const CLASSES = [
  {
    name: "Infantil",
    detail: "Disciplina, respeito e muita alegria.",
    message: "Oi, Buda! Quero saber da turma infantil.",
  },
  {
    name: "Feminina",
    detail: "Força, confiança e defesa pessoal.",
    message: "Oi, Buda! Quero saber da turma feminina.",
  },
  {
    name: "Todos os níveis",
    detail: "Do primeiro treino à competição.",
    message: "Oi, Buda! Quero saber da turma para todos os níveis.",
  },
];

/** Each class opens WhatsApp with its own message already written. */
export function Classes() {
  return (
    <ul className="grid wide:grid-cols-3 wide:gap-x-[clamp(1rem,2vw,2.5rem)]">
      {CLASSES.map(({ name, detail, message }) => (
        <li key={name} data-class>
          <a
            href={whatsapp(message)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Turma ${name.toLowerCase()}: perguntar no WhatsApp`}
            className="group relative flex h-full items-baseline justify-between gap-x-4 py-3 tiny:py-2.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink wide:block wide:pt-5 wide:pb-1 short:pt-3"
          >
            {/* The rule is a belt: hovering wraps it in red. */}
            <span
              aria-hidden
              data-rule
              className="absolute inset-x-0 top-0 h-0.5 origin-left overflow-hidden bg-ink wide:h-1.5"
            >
              <span className="absolute inset-0 origin-left scale-x-0 bg-red transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
            </span>
            <span className="subhead block shrink-0 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-1.5 motion-reduce:transition-none">
              {name}
            </span>
            <span className="text-right text-sm leading-snug text-pretty text-ink/75 wide:mt-2 wide:block wide:text-left wide:text-[max(1rem,1.1vw)] short:hidden tiny:hidden">
              {detail}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
