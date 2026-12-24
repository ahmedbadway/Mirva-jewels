// Turns the page into the list of points the chain follows, in page pixels.
import { HEADING_PATHS } from "./headingPaths.js";
import { $, $$, isWide } from "../utils.js";

/** One row of the shop grid: from one edge to the other, behind each piece. */
function rowPoints(row, fromRight, isLast, width) {
  const wide = isWide();
  const left = wide ? width * 0.025 : 1;
  const right = wide ? width * 0.975 : width - 1;
  const first = row[0];
  const last = row.at(-1);
  const top = Math.min(...row.map((box) => box.y));
  const gap = row[1] ? (row[1].x + row[1].w + first.x) / 2 : first.x - 20;
  const behind = (box, at) => [box.x + box.w * 0.5, box.y + box.h * at, -1];
  if (!fromRight)
    return [
      [left, top + first.h * 0.12, 0],
      behind(last, 0.4),
      [gap, top + first.h * 0.75, 0],
      behind(first, 0.8),
      [right, first.y + first.h + 40, 0],
    ];
  // after the last row the chain turns below the prices, not across them
  const drop = isLast ? (wide ? 225 : 205) : 30;
  return [
    [right, top + first.h * 0.1, 0],
    behind(first, 0.45),
    [gap, top + first.h * 0.72, 0],
    behind(last, 0.66),
    [left, last.y + last.h * 0.96, 0],
    [left, last.y + last.h + drop, 0],
  ];
}

export function chainRoute(root, headings, box, width, unit) {
  const points = [];
  const depth = (z) => z * 16 * unit;
  let next = 0;
  for (const el of $$(".w, .gl, [data-weave]", root)) {
    if (el.classList.contains("gl")) {
      const h = headings[next++];
      for (const [x, y] of HEADING_PATHS[h.k])
        points.push({ x: h.x + x * h.w, y: h.y + y * h.h, z: 0, k: 0.14, g: h.id });
    } else if ("weave" in el.dataset) {
      const cells = $$("a", el)
        .map((a) => $(".fig", a))
        .filter(Boolean)
        .map(box);
      const perRow = isWide() ? 3 : 2;
      const rows = [];
      for (let i = 0; i < cells.length; i += perRow) rows.push(cells.slice(i, i + perRow));
      rows.forEach((row, i) => {
        for (const [x, y, z] of rowPoints(row, i % 2 === 1, i === rows.length - 1, width))
          points.push({ x, y, z: depth(z), k: z ? 0.4 : 0.25, g: 0 });
      });
    } else {
      const { x, y } = box(el);
      points.push({ x, y, z: depth(Number(el.dataset.z)), k: Number(el.dataset.k), g: 0 });
    }
  }
  // the footer: the chain ends beside the last letter
  const end = headings.at(-1);
  if (end) {
    points.length -= 2;
    points.push(
      { x: end.x + end.w * 0.12, y: end.y + end.h * 0.42, z: 0, k: 0.2, g: end.id },
      { x: end.x - end.w * 0.03, y: end.y + end.h * 0.62, z: 0, k: 0.3, g: end.id },
      { x: end.x - end.w * 0.035, y: end.y + end.h * 1.02, z: 0, k: 0.6, g: 0 },
    );
  }
  return points;
}
