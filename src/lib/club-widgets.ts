import { clubSystems } from "@/config/gym";

/**
 * Club Systems widgets (the same embed code Club Systems gives in Setup >
 * Guest Widget). Each one is served as its own small page at
 * /widgets/<kind> and shown in a frame, because the widgets bring a large
 * global stylesheet that would otherwise restyle the rest of our site.
 */
const CDN = "https://storage.googleapis.com/hcs_cdn_prod";
const ICON_CSS = [
  "https://cdn.materialdesignicons.com/2.5.94/css/materialdesignicons.min.css",
  "https://use.fontawesome.com/releases/v5.2.0/css/all.css",
];

export type WidgetKind = "guest-signup";

const WIDGETS: Record<WidgetKind, { title: string; script: string; element: () => string; enabled: () => boolean }> = {
  "guest-signup": {
    title: "Interested in joining",
    script: `${CDN}/prospect_widget/1.0/js/prospect-widget.js`,
    element: () =>
      `<cs-prospect-widget company-id="${attr(clubSystems.widgets.companyId)}" site-number="${attr(clubSystems.widgets.siteNumber)}"></cs-prospect-widget>`,
    enabled: () => clubSystems.widgets.guestSignup,
  },
};

const attr = (v: string) => v.replace(/[^A-Za-z0-9_-]/g, "");

export const widgetTitle = (kind: WidgetKind) => WIDGETS[kind].title;

/** The /widgets/<kind> page: just the Club Systems embed code, or 404 if the widget is turned off. */
export function widgetResponse(kind: WidgetKind): Response {
  const w = WIDGETS[kind];
  if (!w.enabled()) return new Response("Not found", { status: 404 });
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${w.title}</title>
${ICON_CSS.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
<style>html,body{margin:0;background:transparent}body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}</style>
</head>
<body>
${w.element()}
<script src="${w.script}"></script>
</body>
</html>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
