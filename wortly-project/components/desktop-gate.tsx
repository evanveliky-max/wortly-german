import qrcode from "qrcode-generator";
import { TutorialMascot } from "@/components/tutorial/TutorialMascot";

// Shown instead of the app to computers on the GitHub Pages site (lib/desktop-gate.ts).
export const DESKTOP_GATE_STRINGS = {
  en: {
    title: "Wortly is made for phones",
    text: "Scan the code with your phone's camera to open Wortly there. Your progress is saved on each device separately.",
    link: "Or open this link on your phone:",
  },
  uk: {
    title: "Wortly створено для телефонів",
    text: "Відскануйте код камерою телефона, щоб відкрити Wortly на ньому. Прогрес зберігається окремо на кожному пристрої.",
    link: "Або відкрийте це посилання на телефоні:",
  },
} as const;

export function qrSvg(text: string): string {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
}

export function DesktopGate({ url, locale }: { url: string; locale: "en" | "uk" }) {
  const t = DESKTOP_GATE_STRINGS[locale];
  return (
    <main className="desktop-gate" lang={locale}>
      <TutorialMascot pose="wave" size={96} />
      <h1>{t.title}</h1>
      <p>{t.text}</p>
      {/* The SVG is built by qrcode-generator from our own URL, nothing user-supplied. */}
      <div className="desktop-gate-qr" role="img" aria-label="QR code" dangerouslySetInnerHTML={{ __html: qrSvg(url) }} />
      <p className="desktop-gate-link">
        {t.link} <a href={url}>{url}</a>
      </p>
    </main>
  );
}
