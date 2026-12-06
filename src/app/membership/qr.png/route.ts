import { membership } from "@/data/membership";
import { qrPng } from "@/lib/qr";

/** Prerendered at build time into out/membership/qr.png (required for the static GitHub Pages export). */
export const dynamic = "force-static";

export async function GET() {
  const png = await qrPng(membership.applicationFormUrl);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
