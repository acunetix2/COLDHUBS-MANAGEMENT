// AI produce pre-check. Runs on the phone, so it works offline and no photo leaves the device.
// Prototype model: colour and sharpness analysis of the photo. A trained model (for example a
// TensorFlow.js classifier per produce type) can replace analysePixels() without changing the UI.

const SIZE = 160; // photos are scaled down before analysis

const hsv = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max ? d / max : 0, max];
};

// What each produce should look like: the hue range of sound produce, and colours that signal a problem.
const PROFILES = {
  mangoes: { good: [[40, 140]], over: [[0, 30]], overMsg: 'Many fruits look very ripe. Ripe mangoes do not keep long in cold storage.' },
  avocados: { good: [[60, 160]], over: [[250, 360], [0, 25]], overMsg: 'Some fruits look dark or soft. Bring hard, green avocados.' },
  tomatoes: { good: [[0, 20], [340, 360], [20, 110]], over: [], overMsg: '' },
  beans: { good: [[60, 160]], over: [[20, 55]], overMsg: 'Some beans look yellow. Bring fresh, green beans.' },
  other: { good: [[0, 360]], over: [], overMsg: '' },
};
const inRanges = (h, ranges) => ranges.some(([a, b]) => h >= a && h <= b);

export function analysePixels(data, w, h, produce = 'other') {
  const profile = PROFILES[produce] ?? PROFILES.other;
  const gray = new Float32Array(w * h);
  let total = 0, light = 0, produceN = 0, blemish = 0, over = 0, good = 0;
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    const [hue, sat, val] = hsv(r, g, b);
    gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    total += val;
    if (val > 0.55) light++;
    // Background: very pale, grey or black areas.
    if (sat < 0.18 && val > 0.25) continue;
    produceN++;
    const brown = hue >= 10 && hue <= 45 && sat > 0.35 && val < 0.5;
    const dark = val < 0.22;
    if (brown || dark) blemish++;
    else if (profile.over.length && inRanges(hue, profile.over) && val < 0.75) over++;
    else if (inRanges(hue, profile.good)) good++;
  }
  // Sharpness: variance of the Laplacian. Low means a blurred photo.
  let lapSum = 0, lapSq = 0, n = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w];
      lapSum += l; lapSq += l * l; n++;
    }
  }
  const sharpness = lapSq / n - (lapSum / n) ** 2;
  const brightness = total / (w * h);
  const coverage = produceN / (w * h);
  const blemishPct = produceN ? (blemish / produceN) * 100 : 0;
  const overPct = produceN ? (over / produceN) * 100 : 0;

  const photo = [];
  if (brightness < 0.25) photo.push('The photo is too dark. Take it in daylight.');
  if (sharpness < 40) photo.push('The photo is blurred. Hold the phone still and tap to focus.');
  if (coverage < 0.15) photo.push('We could not see much produce. Fill the photo with the crate.');
  if (photo.length) return { verdict: 'retake', score: null, findings: photo, blemishPct: 0, overPct: 0 };

  const score = Math.round(Math.max(0, Math.min(100, 100 - blemishPct * 2.2 - overPct * 1.1)));
  const findings = [];
  if (blemishPct > 6) findings.push(`Dark or brown patches on about ${Math.round(blemishPct)}% of the produce. These may be bruises or rot.`);
  else findings.push('Few dark or brown patches were found.');
  if (overPct > 12 && profile.overMsg) findings.push(profile.overMsg);
  if (good / Math.max(1, produceN) > 0.5) findings.push('Colour looks right for storage.');
  const verdict = score >= 75 ? 'good' : score >= 50 ? 'check' : 'risk';
  return { verdict, score, findings, blemishPct: Math.round(blemishPct), overPct: Math.round(overPct) };
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

export async function analyseImage(src, produce) {
  const img = await loadImage(src);
  const scale = SIZE / Math.max(img.width, img.height);
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  return analysePixels(ctx.getImageData(0, 0, w, h).data, w, h, produce);
}

// Sample photos for demonstrations, drawn on the fly so the prototype needs no image files.
const BASE = {
  mangoes: ['#7fb33a', '#c9b236'],
  avocados: ['#3f7a2a', '#5e9435'],
  tomatoes: ['#d9301f', '#e2552c'],
  beans: ['#4f9a2f', '#3c8424'],
  other: ['#e08a1e', '#d47a16'],
};
export function sampleImage(produce = 'mangoes', damaged = false) {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 360;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8d4cc'; // pale plastic crate
  ctx.fillRect(0, 0, 480, 360);
  const [a, b] = BASE[produce] ?? BASE.other;
  let seed = damaged ? 7 : 3;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 5; x++) {
      const cx = 52 + x * 94 + rnd() * 10;
      const cy = 50 + y * 88 + rnd() * 10;
      const g = ctx.createRadialGradient(cx - 14, cy - 14, 6, cx, cy, 46);
      g.addColorStop(0, '#ffffffaa');
      g.addColorStop(0.25, rnd() > 0.5 ? a : b);
      g.addColorStop(1, rnd() > 0.5 ? b : a);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 44, 38, rnd(), 0, Math.PI * 2);
      ctx.fill();
      const spots = damaged ? 2 + Math.floor(rnd() * 4) : rnd() > 0.8 ? 1 : 0;
      for (let s = 0; s < spots; s++) {
        ctx.fillStyle = damaged && rnd() > 0.4 ? '#3a2410' : '#6b4418';
        ctx.beginPath();
        ctx.ellipse(cx + (rnd() - 0.5) * 50, cy + (rnd() - 0.5) * 40, damaged ? 8 + rnd() * 12 : 3, damaged ? 6 + rnd() * 9 : 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return c.toDataURL('image/jpeg', 0.85);
}
