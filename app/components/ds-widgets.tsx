"use client";

import { useEffect, useState } from "react";

// the handheld's top screen: an analogue clock and this month's calendar, in
// sydney's time like the taskbar clock. our own markup, styled in ds.css
// (.ds-clock, .ds-cal); ds.css ships both as web components, but those are
// 140kb of bundled script for two small pictures.

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Australia/Sydney",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  hourCycle: "h23",
});

function sydney(now: Date) {
  const p: Record<string, number> = {};
  for (const { type, value } of fmt.formatToParts(now)) p[type] = Number(value);
  return { y: p.year, mo: p.month, d: p.day, h: p.hour, mi: p.minute, s: p.second };
}

// the face is drawn at its real size, so one unit is one screen pixel
const FACE = 156;
const C = FACE / 2;

/** a hand from the centre of the face, `turn` in whole turns */
function Hand({ turn, length, width, color }: { turn: number; length: number; width: number; color: string }) {
  const a = turn * 2 * Math.PI;
  return (
    <line x1={C} y1={C} x2={C + Math.sin(a) * length} y2={C - Math.cos(a) * length} stroke={color} strokeWidth={width} />
  );
}

const DAYS = ["su", "mo", "tu", "we", "th", "fr", "sa"];

export function DsWidgets() {
  // null until mounted: the server's "now" would disagree with the browser's
  const [now, setNow] = useState<Date | null>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    // reduced motion: no second hand, and the face moves once a minute
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(calm);
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), calm ? 30_000 : 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <div className="ds-widgets" aria-hidden="true" />;

  const t = sydney(now);
  // the month as rows of seven, padded with nulls. utc on purpose: the date
  // arithmetic must not pick up the visitor's own timezone
  const first = new Date(Date.UTC(t.y, t.mo - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(t.y, t.mo, 0)).getUTCDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  const hhmm = `${String(t.h).padStart(2, "0")}:${String(t.mi).padStart(2, "0")}`;

  return (
    <div className="ds-widgets">
      <svg
        className="ds-clock"
        viewBox={`0 0 ${FACE} ${FACE}`}
        role="img"
        aria-label={`clock: ${hhmm} in sydney`}
      >
        {/* 12, 3, 6 and 9 are numerals; the other hours are square dots */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * Math.PI;
          const r = i % 3 === 0 ? 56 : 62;
          const x = Math.round(C + Math.sin(a) * r);
          const y = Math.round(C - Math.cos(a) * r);
          return i % 3 === 0 ? (
            <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central">
              {i || 12}
            </text>
          ) : (
            <rect key={i} x={x - 2} y={y - 2} width={5} height={5} fill="#797979" />
          );
        })}
        <Hand turn={(t.h % 12) / 12 + t.mi / 720} length={36} width={5} color="#797979" />
        <Hand turn={t.mi / 60} length={56} width={5} color="#8aa2b2" />
        {!still && <Hand turn={t.s / 60} length={60} width={1} color="#d30000" />}
        <rect x={C - 4} y={C - 4} width={8} height={8} fill="#494949" />
      </svg>

      <table className="ds-cal">
        <caption>
          {/* an even width, so that centring it lands on a whole pixel (ds.css) */}
          <span className="px-even">{String(t.mo).padStart(2, "0")}/{t.y}</span>
        </caption>
        <thead>
          <tr>
            {DAYS.map((d) => (
              <th key={d} scope="col">
                <span>{d}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((day, i) => (
                <td key={i} aria-current={day === t.d ? "date" : undefined}>
                  {day && <span>{day}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
