/** Draws tide.png, the picture the made-up tidewatch shows. */
import sharp from "sharp";

const [width, height] = [1428, 456];
const tides = [[-2.4, 4.4], [3.8, 0.9], [10.03, 4.6], [16.35, 1.1], [22.62, 4.2], [29, 1.2]];
const x = (hour) => 60 + (hour / 24) * (width - 80);
const y = (metres) => height - 60 - (metres / 5) * (height - 90);

const level = (hour) => {
  const after = tides.findIndex(([at]) => at > hour);
  const [[from, low], [to, high]] = [tides[after - 1], tides[after]];
  return (low + high) / 2 + ((low - high) / 2) * Math.cos((Math.PI * (hour - from)) / (to - from));
};
const curve = Array.from({ length: 193 }, (_, i) => `${x(i / 8)} ${y(level(i / 8))}`).join(" L ");
const text = `font-family="Menlo" font-size="24" fill="#8794a6"`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#5b9bd5" stop-opacity=".55"/><stop offset="1" stop-color="#5b9bd5" stop-opacity=".08"/></linearGradient></defs>
${[1, 3, 5].map((m) => `<path d="M ${x(0)} ${y(m)} H ${x(24)}" stroke="#8794a6" stroke-opacity=".35" stroke-width="2"/><text x="4" y="${y(m) + 8}" ${text}>${m}m</text>`).join("")}
<path d="M ${x(0)} ${y(0)} L ${curve} L ${x(24)} ${y(0)} Z" fill="url(#sea)"/>
<path d="M ${curve}" fill="none" stroke="#5b9bd5" stroke-width="6" stroke-linejoin="round"/>
${tides.slice(1, 5).map(([at, m]) => `<circle cx="${x(at)}" cy="${y(m)}" r="11" fill="#e0a57a"/>`).join("")}
${[0, 6, 12, 18].map((h) => `<text x="${x(h)}" y="${height - 14}" ${text}>${String(h).padStart(2, "0")}:00</text>`).join("")}
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(process.argv[2]);
