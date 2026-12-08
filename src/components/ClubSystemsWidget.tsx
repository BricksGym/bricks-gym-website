"use client";

import { useEffect, useRef, useState } from "react";
import { widgetTitle, type WidgetKind } from "@/lib/club-widgets";

/**
 * Shows a Club Systems widget (served from /widgets/<kind>) in a frame that
 * grows to fit its content. Its data comes straight from Club Systems.
 */
export function ClubSystemsWidget({ kind, className }: { kind: WidgetKind; className?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(480);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let observer: ResizeObserver | undefined;
    const watch = () => {
      const doc = el.contentDocument;
      if (!doc?.body) return;
      observer?.disconnect();
      observer = new ResizeObserver(() =>
        setHeight(Math.max(200, doc.documentElement.scrollHeight, doc.body.scrollHeight)),
      );
      observer.observe(doc.body);
      observer.observe(doc.documentElement);
    };
    el.addEventListener("load", watch);
    watch();
    return () => {
      el.removeEventListener("load", watch);
      observer?.disconnect();
    };
  }, []);

  return (
    <iframe
      ref={frame}
      src={`/widgets/${kind}`}
      title={widgetTitle(kind)}
      style={{ height }}
      scrolling="no"
      className={`block w-full border-0 ${className ?? ""}`}
    />
  );
}
