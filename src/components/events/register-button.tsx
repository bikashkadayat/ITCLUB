import { ClipboardPen } from "lucide-react";
import { cn } from "@/lib/utils";

/** "Register Now": opens an event's official registration form in a new tab. */
export function RegisterButton({ href, eventTitle, onDark = false, size = "md", className }: { href: string; eventTitle: string; onDark?: boolean; size?: "md" | "lg"; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Register Now for ${eventTitle} (opens the registration form in a new tab)`}
      data-register
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all hover:-translate-y-0.5",
        size === "lg" ? "h-14 px-8 text-base" : "h-12 px-6 text-sm",
        onDark ? "bg-white text-brand-blue shadow-lg shadow-black/25 hover:bg-white/90" : "bg-primary text-primary-foreground shadow-lg shadow-brand-blue/25 hover:bg-primary/90",
        className
      )}
    >
      <ClipboardPen className={size === "lg" ? "size-5" : "size-4"} aria-hidden /> Register Now
    </a>
  );
}
