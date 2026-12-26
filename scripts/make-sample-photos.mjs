// Draws stand-in rug photos until real ones are uploaded. Usage: node scripts/make-sample-photos.mjs <temp dir> [view 1, 2 or 3]
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const tmp = process.argv[2];
const only = Number(process.argv[3]) || 0;
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
mkdirSync("public/samples", { recursive: true });
const wave = (y, a, w, W, p = 0) => { let d = `M-40 ${y}`; for (let x = -40; x <= W + 40; x += 10) d += `L${x} ${(y + a * Math.sin((x / w) * 2 * Math.PI + p)).toFixed(1)}`; return d; };
const petals = (cx, cy, r, n, pr, c) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return `<circle cx="${cx + r * Math.cos(a)}" cy="${cy + r * Math.sin(a)}" r="${pr}" fill="${c}"/>`; }).join("");

// Each rug: w and h in art units (100 = 1 ft), outline shape, artwork.
const rugs = {
  "melted-checker": { w: 500, h: 800, clip: `<rect width="500" height="800" rx="26"/>`, art: (() => {
    let o = `<rect width="500" height="800" fill="#F6EFE2"/>`; const f = (u, v) => [u * 100 + 26 * Math.sin(v * 1.15 + u * .5), v * 100 + 26 * Math.sin(u * 1.4 + v * .6)];
    for (let i = -1; i < 6; i++) for (let j = -1; j < 9; j++) if ((i + j) % 2 === 0) { const p = []; for (let t = 0; t < 1; t += .1) p.push(f(i + t, j)); for (let t = 0; t < 1; t += .1) p.push(f(i + 1, j + t)); for (let t = 0; t < 1; t += .1) p.push(f(i + 1 - t, j + 1)); for (let t = 0; t < 1; t += .1) p.push(f(i, j + 1 - t)); o += `<polygon points="${p.map((q) => q.map((n) => n.toFixed(1)).join()).join(" ")}" fill="#1F5C46"/>`; }
    return o; })() },
  "big-daisy": { w: 400, h: 400, clip: petals(200, 200, 128, 9, 66, "#000") + `<circle cx="200" cy="200" r="130"/>`, art: `<rect width="400" height="400" fill="#E8A6C1"/>${petals(200, 200, 126, 9, 50, "#FFF6EC")}<circle cx="200" cy="200" r="112" fill="#FFF6EC"/><circle cx="200" cy="200" r="62" fill="#F2B233"/><circle cx="200" cy="200" r="36" fill="#DD8420"/>` },
  "low-sun": { w: 600, h: 900, clip: `<rect width="600" height="900" rx="20"/>`, art: `<rect width="600" height="900" fill="#F3C9A5"/><circle cx="300" cy="380" r="205" fill="#E9682C"/><circle cx="300" cy="380" r="140" fill="#F3A33C"/>${[["#C2452D", 470], ["#8C2F39", 570], ["#4B2142", 670], ["#241331", 780]].map(([c, y], i) => `<path d="${wave(y, 26, 520, 600, i * 1.3)}V940H-40Z" fill="${c}"/>`).join("")}` },
  "puddle": { w: 600, h: 400, clip: `<path d="M120 40C230 -20 300 60 400 30C530 0 620 90 580 200C550 290 590 340 480 380C380 410 320 340 220 380C110 410 0 360 20 240C35 160 20 90 120 40Z"/>`, art: ["#173F8A", "#2F6FD0", "#7FB2EE", "#D9ECFA", "#FFFFFF"].map((c, i) => `<path transform="translate(300 205) scale(${1.06 - i * .2}) translate(-300 -205)" d="M120 40C230 -20 300 60 400 30C530 0 620 90 580 200C550 290 590 340 480 380C380 410 320 340 220 380C110 410 0 360 20 240C35 160 20 90 120 40Z" fill="${c}"/>`).join("") },
  "slow-river": { w: 250, h: 800, clip: `<rect width="250" height="800" rx="18"/>`, art: `<g transform="rotate(90 125 125) translate(0 0)"><rect y="-10" width="820" height="270" fill="#F4E7D3"/>${["#D2553D", "#EFA13A", "#1E6F6B", "#143C48", "#EFA13A"].map((c, i) => `<path d="${wave(28 + i * 50, 24, 400, 820)}" fill="none" stroke="${c}" stroke-width="27"/>`).join("")}</g>` },
  "toadstool": { w: 400, h: 450, clip: `<path d="M20 215C20 85 110 15 200 15C290 15 380 85 380 215C380 270 320 268 275 262C282 330 300 380 292 410C285 440 115 440 108 410C100 380 118 330 125 262C80 268 20 270 20 215Z"/>`, art: `<rect width="400" height="450" fill="#F7EBD8"/><path d="M10 0H390V215C390 275 300 262 200 256C100 262 10 275 10 215Z" fill="#CF3A2B"/><path d="M130 262C170 285 230 285 270 262L266 300C230 315 170 315 134 300Z" fill="#E0C7A4"/>${[[200, 95, 42], [95, 160, 28], [300, 165, 32], [190, 200, 22], [285, 75, 18], [115, 75, 17]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF8EC"/>`).join("")}` },
  "night-garden": { w: 500, h: 700, clip: `<rect width="500" height="700" rx="22"/>`, art: `<rect width="500" height="700" fill="#1C2340"/>${[[120, 130, 54, "#F08C6C"], [370, 230, 68, "#F4C95D"], [140, 400, 72, "#D8A7E0"], [380, 520, 56, "#F08C6C"], [160, 620, 42, "#F4C95D"]].map(([x, y, r, c], i) => `<path d="M${x} ${y}q${i % 2 ? -60 : 60} 90 ${i % 2 ? -20 : 30} 190" stroke="#4C8C6B" stroke-width="16" fill="none"/>${petals(x, y, r * .72, 6, r * .46, c)}<circle cx="${x}" cy="${y}" r="${r * .4}" fill="#FFF3DC"/>`).join("")}` },
  "good-day": { w: 300, h: 300, clip: `<circle cx="150" cy="150" r="146"/>`, art: `<rect width="300" height="300" fill="#F6C431"/><ellipse cx="105" cy="118" rx="16" ry="26" fill="#23170E"/><ellipse cx="195" cy="118" rx="16" ry="26" fill="#23170E"/><path d="M70 178C95 240 205 240 230 178" fill="none" stroke="#23170E" stroke-width="17" stroke-linecap="round"/>` },
};

const floors = {
  cement: `<rect width="1200" height="1500" fill="#C9CBCD"/><rect width="1200" height="1500" filter="url(#cement)" opacity=".5"/>`,
  wood: `<rect width="1200" height="1500" fill="#A9794F"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 180 - 20}" width="177" height="1500" fill="${["#B58457", "#A87549", "#BC8E62", "#AE7D50"][i % 4]}"/><rect x="${i * 180 - 20}" y="${(i * 530) % 1400}" width="177" height="4" fill="#6E4A2C" opacity=".7"/>`).join("")}<rect width="1200" height="1500" filter="url(#grain)" opacity=".35"/>`,
  dark: `<rect width="1200" height="1500" fill="#4B4643"/><rect width="1200" height="1500" filter="url(#cement)" opacity=".28"/>`,
};
const defs = (r, k) => `<defs>
<filter id="cement"><feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="5" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .52  .9 .5 0 0 -.4"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".07 .004" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .14  0 0 0 0 .07  1.5 0 0 0 -.5"/></filter>
<filter id="pile" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="turbulence" baseFrequency="${(.17 / k).toFixed(4)}" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${9 * k}" xChannelSelector="R" yChannelSelector="G" result="d"/><feDiffuseLighting in="n" surfaceScale="${3.2 * k}" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting><feComposite in="d" in2="l" operator="arithmetic" k1="1.12" k2=".1" k3="0" k4="0" result="t"/><feComposite in="t" in2="d" operator="in"/></filter>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter><filter id="sh2"><feGaussianBlur stdDeviation="4"/></filter><clipPath id="c">${r.clip}</clipPath>
<radialGradient id="light" cx=".25" cy=".15" r="1.1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>`;
const rugAt = (r, tf) => `<g transform="${tf}"><g transform="translate(10 16)" filter="url(#sh)" opacity=".5">${r.clip}</g><g transform="translate(3 6)" filter="url(#sh2)" opacity=".6">${r.clip}</g><g filter="url(#pile)"><g clip-path="url(#c)">${r.art}</g></g></g>`;

const flat = (r, floor) => { const s = Math.min(960 / r.w, 1240 / r.h); return `<svg viewBox="0 0 1200 1500" width="1200" height="1500">${defs(r, 1 / s * 1.25)}${floors[floor]}${rugAt(r, `translate(600 750) rotate(-1.2) scale(${s}) translate(${-r.w / 2} ${-r.h / 2})`)}<rect width="1200" height="1500" fill="url(#light)"/></svg>`; };
const close = (r, floor) => { const s = Math.min(960 / r.w, 1240 / r.h) * 2.5; return `<svg viewBox="0 0 1200 1500" width="1200" height="1500">${defs(r, 1 / s * 2.3)}${floors[floor]}${rugAt(r, `translate(640 760) rotate(-14) scale(${s}) translate(${-r.w * .3} ${-r.h * .3})`)}<rect width="1200" height="1500" fill="url(#light)"/></svg>`; };
const room = (r, floor) => { const s = 0.9; // 90 px per foot, matching the sofa
  const back = r.h > 600 ? 120 : 260; return `<div style="position:absolute;inset:0;background:linear-gradient(#ECEBE8,#DAD9D5 46%)"></div><div style="position:absolute;left:0;right:0;top:640px;height:26px;background:#F8F8F6;box-shadow:0 3px 6px #0003"></div>
<div style="position:absolute;left:0;right:0;top:666px;bottom:0;perspective:2200px;perspective-origin:50% -240px;overflow:hidden"><div style="position:absolute;left:-900px;width:3000px;height:2600px;top:0;transform-origin:50% 0;transform:rotateX(68deg)"><svg viewBox="0 0 3000 2600" width="3000" height="2600">${defs(r, 1.1)}<svg viewBox="0 0 1200 1040" width="3000" height="2600" preserveAspectRatio="xMidYMin slice">${floors[floor]}</svg>${rugAt(r, `translate(1500 ${back + r.h * s / 2}) rotate(7) scale(${s}) translate(${-r.w / 2} ${-r.h / 2})`)}</svg></div></div>
<div style="position:absolute;left:90px;top:330px;width:640px;height:400px"><div style="position:absolute;inset:40px 0 60px;background:#6E7480;border-radius:34px 34px 14px 14px"></div><div style="position:absolute;left:-26px;top:140px;width:120px;height:210px;background:#5F6570;border-radius:30px 30px 10px 10px"></div><div style="position:absolute;right:-26px;top:140px;width:120px;height:210px;background:#5F6570;border-radius:30px 30px 10px 10px"></div><div style="position:absolute;left:88px;right:88px;top:210px;height:86px;background:#7F8591;border-radius:16px"></div><div style="position:absolute;left:10px;right:10px;top:345px;height:18px;background:#0005;filter:blur(9px)"></div></div>
<div style="position:absolute;left:870px;top:250px;width:190px;height:470px"><div style="position:absolute;bottom:0;left:35px;width:120px;height:120px;background:#E9E6DF;border-radius:8px 8px 40px 40px"></div>${[-34, -14, 6, 24, 42].map((a, i) => `<div style="position:absolute;bottom:105px;left:75px;width:46px;height:${250 + (i % 2) * 60}px;background:${i % 2 ? "#3F6B4C" : "#51805D"};border-radius:50% 50% 45% 45%;transform-origin:50% 100%;transform:rotate(${a}deg)"></div>`).join("")}</div>`; };

const floorFor = { "melted-checker": "cement", "big-daisy": "wood", "low-sun": "cement", puddle: "wood", "slow-river": "cement", toadstool: "wood", "night-garden": "wood", "good-day": "dark" };
for (const [name, r] of Object.entries(rugs)) for (const [n, view] of [[1, flat], [2, close], [3, room]]) {
  if (only && only !== n) continue;
  const html = `${tmp}/${name}-${n}.html`, png = `${tmp}/${name}-${n}.png`;
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1200px;height:1500px;position:relative;overflow:hidden}svg{display:block}</style>${view(r, floorFor[name])}`);
  execFileSync(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${tmp}/prof`, "--window-size=1200,1500", `--screenshot=${png}`, `file:///${html}`], { stdio: "ignore" });
  await sharp(png).webp({ quality: 80 }).toFile(`public/samples/${name}-${n}.webp`);
}
