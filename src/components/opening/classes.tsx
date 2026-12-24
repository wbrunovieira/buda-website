import { Icon, type IconName, Patch } from "@/components/icons";

const CLASSES: {
  name: string;
  icon: IconName;
  detail: string;
  href: string;
}[] = [
  {
    name: "Infantil",
    icon: "smile",
    detail: "Disciplina, respeito e muita alegria.",
    href: "#turma-infantil",
  },
  {
    name: "Feminina",
    icon: "ponytail",
    detail: "Força, confiança e defesa pessoal.",
    href: "#turma-feminina",
  },
  {
    name: "Todos os níveis",
    icon: "team",
    detail: "Do primeiro treino à competição.",
    href: "#turma-todos",
  },
];

/** Each class leads to its own screen further down. */
export function Classes() {
  return (
    <ul className="grid wide:grid-cols-3 wide:gap-x-[clamp(1rem,2vw,2.5rem)]">
      {CLASSES.map(({ name, icon, detail, href }) => (
        <li key={name} data-class>
          <a
            href={href}
            className="group relative flex h-full items-center gap-x-3 py-2.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink tiny:py-1.5 wide:gap-x-4 wide:pt-5 wide:pb-1 snug:flex-col snug:items-start snug:gap-y-2 short:flex-row short:items-center short:pt-3"
          >
            {/* The rule is a belt: hovering wraps it in red. */}
            <span
              aria-hidden
              data-rule
              className="absolute inset-x-0 top-0 h-0.5 origin-left overflow-hidden bg-ink wide:h-1.5"
            >
              <span className="absolute inset-0 origin-left scale-x-0 bg-red transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
            </span>
            <span className="relative shrink-0 mini:hidden">
              <Patch
                name={icon}
                className="size-12 text-red transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-rotate-12 motion-reduce:transition-none tiny:size-10 wide:size-[clamp(3.25rem,4.6vw,5.5rem)] short:size-10"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="subhead block mini:text-[0.95rem]">{name}</span>
              <span className="mt-1 block text-sm leading-snug text-pretty text-ink/75 wide:mt-1.5 wide:text-[max(1rem,1.1vw)] snug:hidden tiny:hidden">
                {detail}
              </span>
            </span>
            <Icon
              name="scroll"
              className="size-5 self-center text-red snug:hidden transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-1 motion-reduce:transition-none"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
