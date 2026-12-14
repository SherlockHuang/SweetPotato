import { range, stats, taskTotals, duration } from "./focus.mjs";

function ranked(rows) {
  return [...taskTotals(rows)].sort((a, b) => b[1] - a[1]);
}

export function overview(sessions, now, unit, offset = 0) {
  const bounds =
    unit === "Last 7 days"
      ? [range(now, "Day", offset * 7 - 6)[0], range(now, "Day", offset * 7)[1]]
      : range(now, unit, offset);
  const data = stats(sessions, bounds);
  const buckets = [];
  const hourly = unit === "Day";
  for (let start = bounds[0]; start < bounds[1];) {
    const end = hourly
      ? Math.min(start + 3600000, bounds[1])
      : range(start, "Day")[1];
    const slice = stats(data.rows, [start, end]);
    buckets.push({ start, end, ms: slice.ms, ranking: ranked(slice.rows) });
    start = end;
  }
  const ranking = ranked(data.rows);
  return { ...data, bounds, buckets, ranking, hourly };
}

function scale(peak) {
  const second = 1000,
    minute = 60000,
    hour = 3600000;
  if (peak && peak < minute)
    return [10, 20, 30, 60].find((n) => n * second >= peak) * second;
  if (peak <= hour)
    return [10, 20, 30, 60].find((n) => n * minute >= peak) * minute;
  return Math.ceil(peak / (2 * hour)) * 2 * hour;
}

function axis(ms) {
  if (ms >= 3600000) return ms / 3600000 + " hr";
  if (ms >= 60000) return ms / 60000 + " min";
  return ms / 1000 + " sec";
}

export function chart({ buckets, hourly, ms, count }) {
  const peak = Math.max(...buckets.map((b) => b.ms));
  const max = scale(peak);
  const week = buckets.length === 7;
  const bars = buckets
    .map(({ start, ms }, i) => {
      const d = new Date(start);
      const hour = String(d.getHours()).padStart(2, "0") + ":00";
      const day = d.toLocaleDateString("en", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
      const label = hourly
        ? d.getHours() % 6 === 0
          ? hour
          : ""
        : week
          ? d.toLocaleDateString("en", { weekday: "short" })
          : i % 5 === 0 && i < buckets.length - 1
            ? d.getDate()
            : "";
      const detail = (hourly ? hour : day) + " · " + duration(ms);
      return `<button class="bucket" aria-label="${detail}" style="--height:${(100 * ms) / max}%">
      ${ms ? "<i></i>" : ""}<span>${label}</span></button>`;
    })
    .join("");
  return `<section class="overview">
    <div class="numbers"><strong>${duration(ms)}</strong><small>${count} session${count === 1 ? "" : "s"}</small></div>
    <div class="chart-caption" aria-live="polite">${ms ? (hourly ? "Focus by hour" : "Focus by day") : "No focus time recorded"}</div>
    <div class="plot ${week ? "weekly" : ""}" role="group" aria-label="Focus time">
      <div class="gridline top">${axis(max)}</div>
      <div class="gridline middle">${axis(max / 2)}</div>
      <div class="gridline bottom">0</div>
      ${bars}
    </div>
  </section>`;
}

export function bindChart(container, onSelect) {
  const caption = container.querySelector(".chart-caption");
  const original = caption.textContent;
  const bars = container.querySelectorAll(".bucket");
  let selected = null;
  function choose(index) {
    selected = selected === index ? null : index;
    bars.forEach((bar, i) => bar.setAttribute("aria-pressed", i === selected));
    caption.textContent = bars[selected]?.getAttribute("aria-label") ?? original;
    onSelect(selected);
  }
  for (const [index, bar] of bars.entries()) {
    bar.setAttribute("aria-pressed", "false");
    bar.onclick = () => choose(index);
    bar.onfocus = bar.onpointerenter = () => {
      caption.textContent = bar.getAttribute("aria-label");
    };
    bar.onblur = bar.onpointerleave = () => {
      const active = bars[selected] ?? container.querySelector(".bucket:focus");
      caption.textContent = active?.getAttribute("aria-label") ?? original;
    };
  }
  return () => choose(null);
}
