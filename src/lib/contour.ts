/** Outline of the logo's B, pushed out by `offset` units. The curves stay concentric. */
export function contour(offset: number): string {
  const radius = 3 + offset;
  const [x1, y1, x2, y2] = [4.98, 3, 5.5, 9]; // centres of the two bowls
  const [dx, dy] = [x2 - x1, y2 - y1];
  const distance = Math.hypot(dx, dy);
  const reach = Math.sqrt(Math.max(0, radius ** 2 - distance ** 2 / 4));
  // Where the bowls meet at the waist.
  const waistX = (x1 + x2) / 2 + (reach * dy) / distance;
  const waistY = (y1 + y2) / 2 - (reach * dx) / distance;
  const n = (value: number) => value.toFixed(3);
  const arc = `A${n(radius)} ${n(radius)} 0 0 1`;
  return `M${n(-offset)} ${n(-offset)}H${x1}${arc} ${n(waistX)} ${n(waistY)}${arc} ${x2} ${n(12 + offset)}H${n(-offset)}Z`;
}
