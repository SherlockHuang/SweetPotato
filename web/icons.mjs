const paths = {
  minimize: "M4 12h16",
  maximize: "M5 5h14v14H5Z",
  restore: "M8 8h12V4H8v4M16 8v12H4V8h12M20 8v8h-4",
  image: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 4-6 5 6M11 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z",
  award: "M8 14l-2 8 6-3 6 3-2-8 M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z",
  sidebar: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM15 3v18",
  target:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 12h.01",
  down: "m6 9 6 6 6-6",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  float: "M11 20H4q-2 0-2-2V6q0-2 2-2h16q2 0 2 2v4M13 13h9v7h-9Z",
  expand: "M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5",
  chart: "M4 20V12m7 8V4m7 16V8",
  plus: "M5 12h14M12 5v14",
  enter: "M20 5v10H4m5-5-5 5 5 5",
  close: "M5 5l14 14M5 19 19 5",
  play: "M6 4v16l14-8Z",
  pause: "M6 5h3v14H6ZM15 5h3v14h-3Z",
  stop: "M6 6h12v12H6Z",
  inbox: "M2 13l4-8h12l4 8v6H2ZM2 13h6l2 3h4l2-3h6",
  circle: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z",
  check: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6",
  back: "m15 6-6 6 6 6",
  next: "m9 6 6 6-6 6",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2",
};
export const icon = (name) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="${["play", "stop", "pause"].includes(name) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
