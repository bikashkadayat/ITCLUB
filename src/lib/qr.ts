import QRCode from "qrcode";

/**
 * QR codes are generated at build time (the site is a static export), so the code on the
 * page and the downloadable PNG always encode whatever URL is in src/data — nothing to
 * regenerate by hand when a link changes.
 */

/** Level M: the code still scans with roughly 15% of it damaged or covered. */
const LEVEL = "M" as const;
/** Quiet zone required by the QR spec: four blank modules on every side. */
const MARGIN = 4;

/** Vector QR code as a single SVG path, with the quiet zone included in the view box. */
export function qrSvg(text: string) {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: LEVEL }).modules;
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; ) {
      if (!data[y * size + x]) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < size && data[y * size + x + run]) run++;
      path += `M${x + MARGIN} ${y + MARGIN}h${run}v1h-${run}z`;
      x += run;
    }
  }
  return { viewBox: size + MARGIN * 2, path };
}

/** Black-on-white PNG, about `targetWidth` pixels wide, with every module a whole number of pixels. */
export function qrPng(text: string, targetWidth = 1024): Promise<Buffer> {
  const { size } = QRCode.create(text, { errorCorrectionLevel: LEVEL }).modules;
  const scale = Math.max(1, Math.round(targetWidth / (size + MARGIN * 2)));
  return QRCode.toBuffer(text, { type: "png", errorCorrectionLevel: LEVEL, margin: MARGIN, scale });
}
