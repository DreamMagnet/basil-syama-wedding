import { wedding } from "../config/wedding.js";
import { toUTCStamp } from "../lib.js";

const esc = (s) => String(s).replace(/([,;\\])/g, "\\$1");

export function GET() {
  const couple = `${wedding.groom} & ${wedding.bride}`;
  const now = toUTCStamp(new Date().toISOString());
  const events = wedding.events.map((ev, i) => [
    "BEGIN:VEVENT",
    `UID:${toUTCStamp(ev.start)}-${i}@${new URL(wedding.site.url).host}`,
    `DTSTAMP:${now}`,
    `DTSTART:${toUTCStamp(ev.start)}`,
    `DTEND:${toUTCStamp(ev.end)}`,
    `SUMMARY:${esc(`${couple} · ${ev.name}`)}`,
    `LOCATION:${esc(`${ev.venue}, ${ev.address}`)}`,
    `DESCRIPTION:${esc(`${ev.subtitle}. Map: ${ev.mapUrl}`)}`,
    "END:VEVENT",
  ].join("\r\n"));
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//wedding//invite//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n");
  return new Response(body, { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
}
