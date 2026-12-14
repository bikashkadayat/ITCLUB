import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin, ArrowLeft, GraduationCap, Mail, MessageCircle } from "lucide-react";
import { events, getEvent } from "@/data/events";
import { siteConfig } from "@/data/site";
import { departments } from "@/data/departments";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Countdown } from "@/components/shared/countdown";
import { EventActions } from "@/components/events/event-actions";
import { formatDateRange, eventTime, cn } from "@/lib/utils";
import { RegisterButton } from "@/components/events/register-button";
import { whatsappUrl, WHATSAPP_DISPLAY } from "@/lib/whatsapp";
import { EventDays } from "@/components/events/event-days";
import { StatusBadge } from "@/components/events/status-badge";
import { eventEnd } from "@/lib/event-status";
import { EventCover } from "@/components/events/event-cover";
import { committeeWithPhotos } from "@/lib/team-photos";
import { AvatarInitials } from "@/components/shared/avatar-initials";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getEvent(slug);
  if (!e) return {};
  return pageMetadata({ title: e.subtitle ? `${e.title} – ${e.subtitle}` : e.title, description: e.summary, path: `/events/${slug}`, type: "article", image: e.image });
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getEvent(slug);
  if (!e) notFound();
  const dept = departments.find((d) => d.slug === e.department);
  const committee = committeeWithPhotos();
  const facilitators = (e.facilitators ?? []).map((f) => ({ ...f, member: committee.find((m) => m.id === f.memberId) })).filter((f) => f.member);
  const startsAt = new Date(e.date);
  const buildNow = new Date().toISOString();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.subtitle ? `${e.title} – ${e.subtitle}` : e.title,
    description: e.summary,
    ...(e.image ? { image: new URL(e.image, siteConfig.url).toString() } : {}),
    startDate: e.date,
    ...(e.endDate ? { endDate: e.endDate } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.venue, address: "New Baneshwor, Kathmandu, Nepal" },
    organizer: { "@type": "Organization", name: "Tech & AI Innovation Club", url: siteConfig.url },
  };
  const badges = (onDark: boolean) => (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge date={e.date} endDate={e.endDate} buildNow={buildNow} onDark={onDark} />
      <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", onDark ? "bg-white/15 text-white" : "bg-secondary text-secondary-foreground")}>{e.type}</span>
      {(dept || e.host) && <span className={cn("rounded-full border px-3 py-1 text-xs", onDark ? "border-white/25" : "border-border")}>{dept?.name ?? e.host}</span>}
      {e.registrationOpen && <span className={cn("rounded-full px-3 py-1 text-xs font-medium", onDark ? "bg-emerald-400/20 text-emerald-200" : "bg-emerald-500/10 text-emerald-600")}>Registration open</span>}
    </div>
  );
  const facts = (className?: string) => (
    <dl className={className}>
      <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /><dt className="sr-only">Dates</dt><dd>{formatDateRange(e.date, e.endDate)}</dd></div>
      <div className="flex items-start gap-2"><Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /><dt className="sr-only">Time</dt><dd>{eventTime(e)}</dd></div>
      <div className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /><dt className="sr-only">Venue</dt><dd>{e.venue}</dd></div>
    </dl>
  );
  const longDay = (date: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kathmandu" }).format(new Date(`${date}T12:00:00+05:45`));
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {e.cover ? (
      <header className="relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-b opacity-40" aria-hidden />
        <div className="container-x relative pb-12 pt-28 sm:pt-36">
          <Breadcrumbs items={[{ label: "Events", href: "/events" }, { label: e.title }]} className="mb-6" />
          {/* Cover banner: the official artwork at its own aspect ratio (nothing cropped), with the title and call to action attached. */}
          <div className="overflow-hidden rounded-3xl border border-brand-blue/30 bg-brand-ink shadow-[0_40px_120px_-40px_var(--glow-blue)] sm:rounded-[2rem]" data-cover-banner>
            <div className="relative">
              <Image src={e.cover.src} alt={e.cover.alt} width={e.cover.width} height={e.cover.height} priority sizes="(min-width: 1280px) 1200px, 100vw" className="block h-auto w-full object-cover" />
              {e.registrationUrl && <RegisterButton href={e.registrationUrl} eventTitle={e.title} onDark className="absolute right-6 top-6 hidden lg:inline-flex" />}
            </div>
            <div className="relative flex flex-col gap-6 border-t border-white/10 bg-gradient-to-r from-brand-ink via-brand-navy to-brand-blue-deep p-6 text-white sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:p-10">
              <div className="min-w-0">
                {badges(true)}
                <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{e.title}</h1>
                {e.subtitle && <p className="mt-2 text-lg font-medium text-white/90 sm:text-xl">{e.subtitle}</p>}
                {e.tagline && <p className="mt-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand-coral-light">{e.tagline}</p>}
              </div>
              {e.registrationUrl && (
                <div className="flex shrink-0 flex-col gap-2 lg:hidden">
                  <RegisterButton href={e.registrationUrl} eventTitle={e.title} onDark size="lg" className="w-full sm:w-auto sm:self-start" />
                  <p className="text-xs text-white/60">Opens the official registration form in a new tab.</p>
                </div>
              )}
              {facts("hidden shrink-0 space-y-2.5 text-sm text-white/90 lg:block lg:max-w-sm [&_svg]:text-brand-coral-light")}
            </div>
          </div>
          <p className="mt-8 max-w-2xl text-lg text-muted-foreground">{e.summary}</p>
          {facts("mt-6 space-y-2.5 text-sm lg:hidden")}
          <Countdown target={startsAt.toISOString()} end={eventEnd(e)} className="mt-6" />
        </div>
      </header>
      ) : (
      <header className="relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-b opacity-40" aria-hidden />
        <div className="container-x relative pb-12 pt-32 sm:pt-40">
          <Breadcrumbs items={[{ label: "Events", href: "/events" }, { label: e.title }]} className="mb-6" />
          {badges(false)}
          <h1 className="mt-5 max-w-4xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">{e.title}</h1>
          {e.tagline && <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary">{e.tagline}</p>}
          {e.motto && <p className="mt-2 text-sm italic text-muted-foreground">{e.motto}</p>}
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{e.summary}</p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" /><dd>{formatDateRange(e.date, e.endDate)} · {eventTime(e)}{e.duration ? ` · ${e.duration}` : ""}</dd></div>
            <div className="flex items-center gap-2"><MapPin className="size-4 text-primary" /><dd>{e.venue}</dd></div>
          </dl>
          <Countdown target={startsAt.toISOString()} end={eventEnd(e)} className="mt-6" />
          <div className="mt-8">
            <EventActions title={e.title} open={e.registrationOpen} registrationUrl={e.registrationUrl} />
          </div>
        </div>
      </header>
      )}
      <div className="container-x grid grid-cols-1 gap-12 py-14 lg:grid-cols-12">
        <div className="prose-club lg:col-span-8">
          {e.photo && (
            <div className="not-prose group relative mb-8 aspect-[16/7] w-full overflow-hidden rounded-3xl border border-border/80">
              <EventCover event={e} sizes="(min-width: 1024px) 60vw, 100vw" />
            </div>
          )}
          {e.description.split(/\n\s*\n/).map((p, i) => (<p key={i} className="text-[17px]">{p}</p>))}
          {e.registrationUrl && (
            <div className="not-prose my-8 flex flex-col gap-4 rounded-2xl border border-primary/25 bg-secondary/50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="mb-0! font-semibold text-foreground">{e.registrationOpen ? "Registration is open" : "Registration"}</p>
                <p className="mb-0! mt-1 text-sm text-muted-foreground">Register through the official form. It opens in a new tab.</p>
              </div>
              <RegisterButton href={e.registrationUrl} eventTitle={e.title} className="w-full shrink-0 sm:w-auto" />
            </div>
          )}
          {e.highlights && e.highlights.length > 0 && (
            <>
              <h2>Event highlights</h2>
              <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2 xl:grid-cols-3">
                {e.highlights.map((h) => (<li key={h} className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-card px-4 py-3 text-sm font-medium transition-colors hover:border-primary/30"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600" aria-hidden>✓</span>{h}</li>))}
              </ul>
            </>
          )}
          {e.categories && (
            <>
              <h2>What you can build</h2>
              <ul className="mt-4 flex list-none flex-wrap gap-2 p-0">
                {e.categories.map((c) => (<li key={c} className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium">{c}</li>))}
              </ul>
            </>
          )}
          {facilitators.length > 0 && (
            <>
              <h2>Facilitators</h2>
              <ul className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2">
                {facilitators.map((f) => (
                  <li key={f.memberId} className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-4">
                    <AvatarInitials name={f.member!.name} photo={f.member!.photo} size={64} className="size-16 rounded-full text-lg ring-4 ring-background" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{f.label}</p>
                      <p className="font-semibold">{f.member!.name}</p>
                      <p className="text-sm text-muted-foreground">{f.member!.position}, Tech &amp; AI Innovation Club</p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          {e.topics && (
            <>
              <h2>{e.topicsLabel ?? "Topics covered"}</h2>
              {e.topicsNote && <p className="text-sm text-muted-foreground">{e.topicsNote}</p>}
              <ul className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2">
                {e.topics.map((t) => (
                  <li key={t.title} className="rounded-2xl border border-border/80 bg-card p-5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-sm text-primary">{String(e.topics!.indexOf(t) + 1).padStart(2, "0")}</span>
                      <h3 className="m-0! text-lg font-semibold">{t.title}</h3>
                    </div>
                    {t.goal && <p className="mt-3 text-sm text-muted-foreground"><strong className="text-foreground">Goal:</strong> {t.goal}</p>}
                    {t.about && <p className="mb-0! mt-3 text-sm text-muted-foreground">{t.about}</p>}
                    {t.itemsLabel && <p className="mb-0! mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t.itemsLabel}</p>}
                    <ul className="mb-0! mt-3 list-none space-y-1.5 p-0 text-sm text-foreground/85">
                      {t.items.map((it) => (<li key={it} className="flex gap-2.5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-coral" aria-hidden />{it}</li>))}
                    </ul>
                  </li>
                ))}
              </ul>
            </>
          )}
          {e.days && (
            <>
              <h2>{e.days.length === 2 ? "Two-day schedule" : "Programme"}</h2>
              <div className="not-prose mt-4"><EventDays days={e.days} detailed /></div>
            </>
          )}
          {e.showcase && (
            <div className="not-prose mt-10 rounded-3xl border border-border/80 bg-gradient-to-br from-brand-navy via-brand-blue-deep to-brand-blue p-8 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/70">Showcase</p>
              <h2 className="mt-2 text-2xl font-semibold">{e.showcase.title}</h2>
              <p className="mt-3 text-pretty leading-relaxed text-white/85">{e.showcase.description}</p>
            </div>
          )}
          {e.mentor && (
            <>
              <h2>Event mentor</h2>
              <div className="not-prose mt-4 flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-5">
                <AvatarInitials name={e.mentor.name} size={64} className="size-16 rounded-full ring-4 ring-background" />
                <div className="min-w-0">
                  <p className="mb-0! text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Mentor</p>
                  <p className="mb-0! mt-1 text-lg font-semibold text-foreground">{e.mentor.name}</p>
                  <p className="mb-0! text-sm text-muted-foreground">{e.mentor.role}</p>
                  {e.mentor.about && <p className="mb-0! mt-2 text-sm text-foreground/85">{e.mentor.about}</p>}
                </div>
              </div>
            </>
          )}
          {e.objectives && (
            <>
              <h2>Objectives</h2>
              <ul>{e.objectives.map((o) => (<li key={o}>{o}</li>))}</ul>
            </>
          )}
          {e.schedule && (
            <>
              <h2>Schedule</h2>
              <ol className="relative mt-4 list-none space-y-0 p-0">
                <div className="absolute bottom-3 left-[7px] top-3 w-px bg-border" aria-hidden />
                {e.schedule.map((sItem) => (
                  <li key={sItem.time} className="relative flex items-start gap-4 py-2 pl-7">
                    <span className="absolute left-0 top-3.5 size-[15px] rounded-full border-2 border-primary bg-background" aria-hidden />
                    <span className="w-20 shrink-0 font-mono text-xs text-primary sm:text-sm">{sItem.time}</span>
                    <span className="text-sm text-foreground/90 sm:text-base">{sItem.title}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          {e.criteria && (
            <>
              <h2>Judging criteria</h2>
              <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
                {e.criteria.map((c) => (<li key={c} className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-sm font-medium"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">✓</span>{c}</li>))}
              </ul>
            </>
          )}
          {e.outcomes && (
            <>
              <h2>Learning outcomes</h2>
              <p className="mb-2 text-sm text-muted-foreground">{e.outcomesLabel ?? "Participants will:"}</p>
              <ul>{e.outcomes.map((o) => (<li key={o}>{o}</li>))}</ul>
            </>
          )}
          {e.deliverables && (
            <>
              <h2>{e.deliverablesLabel ?? "What every team presents"}</h2>
              <ol className={`mt-4 grid list-none gap-2 p-0 ${e.deliverables.length > 5 ? "sm:grid-cols-4" : "sm:grid-cols-5"}`}>
                {e.deliverables.map((d, i) => (<li key={d} className="rounded-xl border border-border/80 bg-card p-3 text-center text-sm font-medium"><span className="block font-mono text-xs text-primary">0{i + 1}</span>{d}</li>))}
              </ol>
            </>
          )}
          {e.takeaways && (
            <>
              <h2>What you leave with</h2>
              <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
                {e.takeaways.map((t) => (<li key={t} className="flex items-center gap-2.5 rounded-xl border border-border/80 bg-card px-4 py-2.5 text-sm font-medium"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">✓</span>{t}</li>))}
              </ul>
            </>
          )}
          {e.awards && (
            <>
              <h2>Recognition</h2>
              <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
                {e.awards.map((a) => (<li key={a} className="flex items-center gap-3 rounded-xl border border-border/80 bg-card px-4 py-3 text-sm font-medium"><span className="font-mono text-xs text-primary">{String(e.awards!.indexOf(a) + 1).padStart(2, "0")}</span>{a}</li>))}
              </ul>
            </>
          )}
          {e.audience && (
            <>
              <h2>Audience</h2>
              <ul className="mt-4 flex list-none flex-wrap gap-2 p-0">
                {e.audience.map((a) => (<li key={a} className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium">{a}</li>))}
              </ul>
            </>
          )}
          {e.type === "Project Exhibition" && e.topics && (
            <>
              <h2>Showcase gallery</h2>
              <p className="text-sm text-muted-foreground">Project photos will be added here after the exhibition.</p>
              <ul className="mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4" aria-label="Showcase gallery placeholders">
                {e.topics.map((t) => (
                  <li key={t.title} className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 p-4 text-center">
                    <span className="text-xs font-medium text-muted-foreground">{t.title}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {e.rules ? (
            <>
              <h2>Eligibility and participation</h2>
              {e.eligibility && (
                <div className="not-prose mt-4 flex gap-4 rounded-2xl border border-brand-coral/40 bg-accent/40 p-5">
                  <GraduationCap className="mt-0.5 size-6 shrink-0 text-brand-red-deep dark:text-brand-coral-light" aria-hidden />
                  <p className="mb-0! font-medium leading-relaxed text-foreground">{e.eligibility}</p>
                </div>
              )}
              <ul className="mt-4 grid list-none gap-3 p-0 sm:grid-cols-2">
                {e.rules.map((r) => (
                  <li key={r.title} className="rounded-2xl border border-border/80 bg-card p-5">
                    <h3 className="m-0! text-base font-semibold">{r.title}</h3>
                    <p className="mb-0! mt-2 text-sm text-muted-foreground">{r.text}</p>
                  </li>
                ))}
              </ul>
              {e.rulesNote && <p className="mt-4 text-sm text-muted-foreground">{e.rulesNote}</p>}
            </>
          ) : (
            e.eligibility && <p className="mt-6 text-sm text-muted-foreground"><strong>Who can join:</strong> {e.eligibility}</p>
          )}
        </div>
        <aside className="space-y-5 lg:col-span-4">
          {(e.format || e.organizer || e.hostInstitution) && (
            <div className="rounded-3xl border border-border/80 bg-card p-6 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Event details</p>
              <dl className="mt-3 space-y-3 [&_dd]:mt-0.5 [&_dd]:font-medium [&_dt]:text-xs [&_dt]:text-muted-foreground">
                {e.format && <div><dt>Format</dt><dd>{e.format}</dd></div>}
                <div>
                  <dt>{e.days ? "Dates" : "Date"}</dt>
                  {e.days ? e.days.map((d) => (<dd key={d.day}>Day {d.day}: {longDay(d.date)}{d.bsDate ? ` (${d.bsDate})` : ""}</dd>)) : <dd>{formatDateRange(e.date, e.endDate)}</dd>}
                </div>
                <div><dt>Time</dt><dd>{eventTime(e)}</dd></div>
                <div><dt>Venue</dt><dd>{e.venue}</dd></div>
                {e.organizer && <div><dt>Organized by</dt><dd>{e.organizer}</dd></div>}
                {e.hostInstitution && <div><dt>Host institution</dt><dd>{e.hostInstitution}</dd></div>}
              </dl>
            </div>
          )}
          <div className="rounded-3xl border border-border/80 bg-card p-6 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How to take part</p>
            {e.howToJoin ? (
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted-foreground">
                {e.howToJoin.map((step) => (<li key={step}>{step}</li>))}
              </ol>
            ) : (
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted-foreground">
                <li>Apply for membership if you have not yet; every event is open to members first.</li>
                <li>Reserve your seat by email or at the club desk; the Event / Program Coordinator confirms by reply.</li>
                <li>Bring your membership card. Attendance is recorded at the venue.</li>
              </ol>
            )}
          </div>
          {e.contactEmail && (
            <div className="rounded-3xl border border-border/80 bg-card p-6 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</p>
              <p className="mt-3 font-medium">{e.organizer ?? siteConfig.name}</p>
              <ul className="mt-2 space-y-2">
                <li><a href={`mailto:${e.contactEmail}`} className="inline-flex items-center gap-2 break-all text-primary underline underline-offset-4"><Mail className="size-4 shrink-0" aria-hidden />{e.contactEmail}</a></li>
                <li><a href={whatsappUrl(`Hello Tech & AI Innovation Club,\n\nI have a question about ${e.title}.\n\nThank you.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-primary underline underline-offset-4"><MessageCircle className="size-4 shrink-0" aria-hidden />WhatsApp {WHATSAPP_DISPLAY}</a></li>
              </ul>
            </div>
          )}
          <Link href="/events" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary"><ArrowLeft className="size-4" /> All events</Link>
        </aside>
      </div>
      {e.registrationUrl && (
        <section className="container-x pb-20 sm:pb-24" aria-labelledby="register-heading">
          <div className="relative overflow-hidden rounded-[2rem] border border-brand-blue/30 bg-gradient-to-br from-brand-navy via-brand-blue-deep to-brand-blue p-8 text-white shadow-[0_40px_120px_-40px_var(--glow-blue)] sm:p-12">
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-10" aria-hidden />
            <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand-coral/30 blur-3xl" aria-hidden />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
              <div className="min-w-0">
                {e.tagline && <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-coral-light">{e.tagline}</p>}
                <h2 id="register-heading" className="mt-3 text-balance text-3xl font-semibold leading-tight sm:text-4xl">Register for {e.title}</h2>
                <p className="mt-4 text-white/85">{formatDateRange(e.date, e.endDate)} · {eventTime(e)}</p>
                <p className="mt-1 text-white/85">{e.venue}</p>
                {e.eligibility && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70">{e.eligibility}</p>}
              </div>
              <RegisterButton href={e.registrationUrl} eventTitle={e.title} onDark size="lg" className="w-full shrink-0 sm:w-auto sm:self-start lg:self-center" />
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
