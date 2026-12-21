import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight, Briefcase, CalendarDays, Check, ChevronDown, Clapperboard,
  Copy, Download, GraduationCap, Layers, Mail, MapPin, Megaphone, PenLine,
  Phone, Search, Smartphone, Workflow
} from 'lucide-react';
import { PROFILE, PROJECTS, type ToolIcon } from '../data/portfolio';

const skillIcons = {
  mobile: Smartphone,
  storyboard: Clapperboard,
  calendar: CalendarDays,
  research: Search,
  activation: Megaphone,
  branding: Workflow,
  writing: PenLine
};

function ToolMark({ icon }: { icon: ToolIcon }) {
  if (icon in skillIcons) {
    const Icon = skillIcons[icon as keyof typeof skillIcons];
    return (
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-wine/8 text-wine">
        <Icon aria-hidden="true" size={21} strokeWidth={1.7} />
      </span>
    );
  }

  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/90 ring-1 ring-ink/5">
      <img alt="" width="28" height="28" className="size-7 object-contain" src={`/icons/${icon}.svg`} />
    </span>
  );
}

const phoneHref = `tel:${PROFILE.phone.replaceAll(' ', '')}`;

interface AboutViewProps {
  onNavigateWork: () => void;
}

export function AboutView({ onNavigateWork }: AboutViewProps) {
  const [copied, setCopied] = useState(false);

  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section className="min-h-dvh bg-canvas pt-24 pb-16 sm:pt-28 lg:pt-32 lg:pb-24">
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-8 md:grid-cols-[2fr_3fr] lg:grid-cols-[5fr_7fr] lg:gap-16">
          <figure className="relative w-full max-w-md justify-self-center overflow-hidden rounded-3xl bg-surface">
            <img
              src={PROFILE.portraitImage}
              alt={`Retrato de ${PROFILE.fullName}`}
              width={1024}
              height={1536}
              fetchPriority="high"
              className="block aspect-square w-full object-cover object-top md:aspect-[4/5]"
            />
            <figcaption className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-canvas/95 px-3 py-2 text-xs font-medium">
              <MapPin size={14} aria-hidden="true" />
              {PROFILE.location}
            </figcaption>
          </figure>

          <div className="flex min-w-0 flex-col">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] sm:gap-3 sm:text-[11px] sm:tracking-[0.14em] text-wine">
              <span className="hidden h-px w-7 bg-current min-[360px]:block" />
              {PROFILE.roleTitle}
            </p>
            <h1 className="mt-4 text-[clamp(2.5rem,12vw,4rem)] leading-none font-medium tracking-[-0.06em] md:text-[clamp(3rem,6vw,5.25rem)]">
              {PROFILE.firstName}{' '}
              <span className="ml-[0.1em] font-serif text-[1.13em] font-normal italic tracking-[-0.035em] text-wine">
                {PROFILE.fullName.slice(PROFILE.firstName.length).trim()}
              </span>
            </h1>
            <p className="mt-5 max-w-[36ch] text-xl font-medium leading-snug tracking-[-0.025em] lg:text-2xl">
              {PROFILE.aboutHeadline}
            </p>
            <div className="order-last mt-6 max-w-[63ch] md:order-none md:mt-5 space-y-3 text-[15px] leading-relaxed text-[#504b47] lg:text-base">
              {PROFILE.aboutParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>

            <p className="mt-6 flex items-center gap-2.5 text-[13px] font-medium sm:text-sm">
              <span className="ml-1 size-2 shrink-0 rounded-full bg-emerald-700 ring-4 ring-emerald-700/10" />
              {PROFILE.availability}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 max-[370px]:[&>*]:px-2.5 max-[370px]:[&>*]:gap-1.5">
              <a
                href="/CV-Nataly-Marchan.pdf"
                download="CV-Nataly-Marchan.pdf"
                type="application/pdf"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-canvas hover:bg-wine sm:px-5 sm:text-sm"
              >
                <Download size={16} aria-hidden="true" />
                Descargar CV (PDF)
              </a>
              <button
                onClick={handleCopyEmail}
                aria-live="polite"
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-ink/25 px-4 text-xs font-semibold hover:border-wine hover:text-wine sm:px-5 sm:text-sm"
              >
                {copied ? <Check size={16} className="text-emerald-700" /> : <Copy size={16} />}
                <span className="inline-grid">
                  <span className={copied ? 'invisible col-start-1 row-start-1' : 'col-start-1 row-start-1'}>
                    Copiar correo
                  </span>
                  {copied && <span className="col-start-1 row-start-1">¡Copiado!</span>}
                </span>
              </button>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-[#504b47]">
              <a href={`mailto:${PROFILE.email}`} className="inline-flex items-center gap-2 hover:text-wine hover:underline">
                <Mail size={15} aria-hidden="true" /> {PROFILE.email}
              </a>
              <a href={phoneHref} className="inline-flex items-center gap-2 hover:text-wine hover:underline">
                <Phone size={15} aria-hidden="true" /> {PROFILE.phone}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-12 border-t border-ink/15 pt-10 md:grid-cols-2 lg:mt-24 lg:gap-16 lg:pt-14">
          {[
            { title: 'Experiencia', Icon: Briefcase, items: PROFILE.experience },
            { title: 'Formación', Icon: GraduationCap, items: PROFILE.education }
          ].map(({ title, Icon, items }) => (
            <section key={title}>
              <h2 className="flex items-center gap-3 text-3xl font-medium tracking-[-0.04em]">
                <Icon size={25} className="text-wine" strokeWidth={1.6} aria-hidden="true" />
                {title}
              </h2>
              <div className="mt-8">
                {items.map((item) => (
                  <article key={item.title} className="relative border-l border-wine/25 pb-8 pl-5 last:pb-0">
                    <span className="absolute -left-[4.5px] top-1 size-2 rounded-full bg-wine ring-4 ring-canvas" />
                    <p className="font-mono text-[11px] text-muted">{item.period} · {item.location}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight">{item.title}</h3>
                    <p className="mt-1 text-sm font-medium text-wine">{item.organization}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[#504b47]">{item.description}</p>
                    <details className="group mt-2">
                      <summary className="flex w-fit cursor-pointer list-none items-center gap-2 py-2 text-[13px] font-semibold hover:text-wine [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">Ver detalles</span>
                        <span className="hidden group-open:inline">Ocultar detalles</span>
                        <ChevronDown size={15} className="group-open:rotate-180 motion-safe:transition-transform" />
                      </summary>
                      <ul className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-[#504b47] marker:text-wine">
                        {item.highlights.map((h) => <li key={h}>{h}</li>)}
                      </ul>
                    </details>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-16 border-t border-ink/15 pt-10 lg:mt-24 lg:pt-14">
          <h2 className="flex items-center gap-3 text-3xl font-medium tracking-[-0.04em] sm:text-4xl">
            <Layers size={26} className="shrink-0 text-wine" strokeWidth={1.6} aria-hidden="true" />
            Herramientas y habilidades
          </h2>
          <div className="mt-9 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {PROFILE.toolGroups.map((group) => (
              <section key={group.category}>
                <h3 className="border-b border-ink/15 pb-3 font-mono text-xs uppercase tracking-[0.12em] text-wine">
                  {group.category}
                </h3>
                <ul className="divide-y divide-ink/10">
                  {group.tools.map((tool) => (
                    <li key={tool.name} className="flex items-center gap-4 py-4">
                      <ToolMark icon={tool.icon} />
                      <div>
                        <p className="text-[15px] font-semibold tracking-tight">{tool.name}</p>
                        <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{tool.focus}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <blockquote className="mx-auto my-16 max-w-[34ch] text-center font-serif text-3xl italic leading-tight text-wine sm:text-4xl lg:my-24 lg:text-[44px]">
          “{PROFILE.philosophyQuote}”
        </blockquote>

        {/* Redes Sociales & Contacto Directo */}
        <section className="border-t border-ink/15 pt-10 lg:pt-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6B6760]">
                Contacto y redes
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#141414]">
                ¿Conversamos sobre tu próxima campaña?
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5C5852]">
                Abierta a prácticas preprofesionales en agencias creativas, marcas en crecimiento o
                colaboraciones puntuales en social media y dirección de arte.
              </p>

              <button
                onClick={onNavigateWork}
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#141414] underline underline-offset-4 hover:opacity-70 cursor-pointer"
              >
                Ver los {PROJECTS.length} proyectos seleccionados
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#141414]/12 border-y border-[#141414]/12">
              <a href={phoneHref} className="group flex items-center justify-between py-5">
                <div>
                  <p className="text-lg font-medium sm:text-xl">Teléfono</p>
                  <p className="font-mono text-sm text-muted">{PROFILE.phone}</p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 transition-colors group-hover:bg-ink group-hover:text-canvas">
                  <Phone size={16} aria-hidden="true" />
                </span>
              </a>
              {PROFILE.socials.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-5"
                >
                  <div>
                    <p className="text-lg sm:text-xl font-medium text-[#141414]">{social.name}</p>
                    <p className="font-mono text-xs text-[#6B6760]">{social.handle}</p>
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 transition-colors group-hover:bg-ink group-hover:text-canvas">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </a>
              ))}

              <button
                onClick={handleCopyEmail}
                className="group flex w-full items-center justify-between py-5 text-left cursor-pointer"
              >
                <div>
                  <p className="text-lg sm:text-xl font-medium text-[#141414]">Correo directo</p>
                  <p className="font-mono text-xs text-[#6B6760] break-all" aria-live="polite">
                    {copied ? '¡Copiado al portapapeles!' : PROFILE.email}
                  </p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 transition-colors group-hover:bg-ink group-hover:text-canvas">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
