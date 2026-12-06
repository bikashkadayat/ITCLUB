import { ArrowUpRight, Download, ScanLine } from "lucide-react";
import { membership } from "@/data/membership";
import { qrSvg } from "@/lib/qr";
import { Reveal } from "@/components/shared/reveal";

/** Served by src/app/membership/qr.png/route.ts — the same code as on the page, as a PNG. */
const QR_PNG_PATH = "/membership/qr.png";

/** Registration card: QR code, register button and QR download, all pointing at the official membership form. */
export function MembershipQr() {
  const qr = qrSvg(membership.applicationFormUrl);
  return (
    <section id="register" className="section scroll-mt-24 pb-0" aria-labelledby="register-heading">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-[0_40px_90px_-60px_var(--glow-blue)]">
            <span className="gradient-brand absolute inset-x-0 top-0 h-1" aria-hidden />
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="p-6 sm:p-12 lg:col-span-7 lg:p-16">
                <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                  <span className="h-px w-6 bg-primary/60" aria-hidden />
                  Membership registration
                </p>
                <h2 id="register-heading" className="text-balance text-3xl font-medium leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem]">
                  Become a Member of <span className="gradient-text block w-fit">Tech &amp; AI Innovation Club</span>
                </h2>
                <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Join our community of technology enthusiasts, innovators, and future leaders. Register today and be part of our journey.
                </p>
                <div className="mt-8">
                  <a
                    href={membership.applicationFormUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-lg shadow-brand-blue/25 transition-all hover:-translate-y-0.5 hover:bg-primary/90 sm:w-auto"
                  >
                    Register as a Member <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </div>
                <p className="mt-8 max-w-md border-l-2 border-brand-coral pl-4 text-sm leading-relaxed text-muted-foreground">
                  Open to interested students of BCA, BSc CSIT, and other eligible programs at Tech AI College.
                </p>
              </div>

              <div className="flex flex-col items-center justify-center gap-7 border-t border-border/80 bg-secondary/50 px-5 py-9 sm:p-12 lg:col-span-5 lg:border-l lg:border-t-0">
                <div className="group relative">
                  <span className="absolute -left-2.5 -top-2.5 size-8 rounded-tl-2xl border-l-2 border-t-2 border-brand-blue transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1 dark:border-brand-blue-light" aria-hidden />
                  <span className="absolute -right-2.5 -top-2.5 size-8 rounded-tr-2xl border-r-2 border-t-2 border-brand-coral transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
                  <span className="absolute -bottom-2.5 -left-2.5 size-8 rounded-bl-2xl border-b-2 border-l-2 border-brand-coral transition-transform duration-300 group-hover:-translate-x-1 group-hover:translate-y-1" aria-hidden />
                  <span className="absolute -bottom-2.5 -right-2.5 size-8 rounded-br-2xl border-b-2 border-r-2 border-brand-blue transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1 dark:border-brand-blue-light" aria-hidden />
                  {/* Always dark-on-white, in both themes: scanners need the contrast. */}
                  <div className="rounded-2xl bg-white p-2 shadow-[0_24px_50px_-30px_var(--glow-blue)] ring-1 ring-black/5">
                    <svg
                      viewBox={`0 0 ${qr.viewBox} ${qr.viewBox}`}
                      className="block size-52 min-[360px]:size-60 sm:size-64 lg:size-72"
                      shapeRendering="crispEdges"
                      role="img"
                      aria-label="QR code for the Tech & AI Innovation Club membership registration form"
                    >
                      <rect width={qr.viewBox} height={qr.viewBox} fill="#ffffff" />
                      <path d={qr.path} fill="#0b0d2a" />
                    </svg>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-4">
                  <p className="inline-flex items-center gap-2 text-center text-sm font-semibold min-[360px]:text-base">
                    <ScanLine className="size-5 shrink-0 text-primary" aria-hidden />
                    Scan the QR Code to Register
                  </p>
                  <a
                    href={QR_PNG_PATH}
                    download="taic-membership-qr.png"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-muted"
                  >
                    <Download className="size-4" aria-hidden /> Download QR Code
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
