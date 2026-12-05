/**
 * Generate default product images (800x800 PNG) for products missing real photos.
 * - Skips products that already have a real uploaded image URL.
 * - Saves to backend/uploads/products/<slug>.png
 * - Updates medicines.image_url in DB (matched by medicine_id)
 *
 * Usage: node scripts/generate-product-images.js
 */
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');
let sharp;
try { sharp = require('sharp'); } catch (e) {
  console.error('Missing dependency: sharp. Run `npm install --save-dev sharp` in backend.');
  process.exit(1);
}

const OUT_DIR = path.join(__dirname, '..', 'uploads', 'products');

function slugify(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapText(text, maxChars, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? line + ' ' + w : w;
    if (next.length <= maxChars) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = w.length > maxChars ? w.slice(0, maxChars - 1) + '…' : w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  const used = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (used < words.length && lines.length) {
    lines[lines.length - 1] = lines[lines.length - 1].replace(/\.*$/, '').slice(0, maxChars - 1) + '…';
  }
  return lines.length ? lines : ['Product'];
}

function isRealImage(url) {
  if (!url) return false;
  const u = String(url).trim();
  if (!u) return false;
  const lower = u.toLowerCase();
  if (lower.includes('medicine-placeholder')) return false;
  if (lower.includes('farm-login')) return false;
  if (lower.includes('veterinarian_at_golden_hour_farm')) return false;
  return true;
}

const CATEGORY_COLORS = {
  Antibiotic:      { bg: '#eff6ff', accent: '#2563eb', soft: '#dbeafe' },
  Antiparasitic:   { bg: '#f0fdf4', accent: '#16a34a', soft: '#dcfce7' },
  Vitamin:         { bg: '#fff7ed', accent: '#ea580c', soft: '#ffedd5' },
  Mineral:         { bg: '#f5f3ff', accent: '#7c3aed', soft: '#ede9fe' },
  Hormone:         { bg: '#fdf2f8', accent: '#db2777', soft: '#fce7f3' },
  Corticosteroid:  { bg: '#fef2f2', accent: '#dc2626', soft: '#fee2e2' },
  Antiprotozoal:   { bg: '#ecfeff', accent: '#0891b2', soft: '#cffafe' },
  Vaccine:         { bg: '#eef2ff', accent: '#4f46e5', soft: '#e0e7ff' },
  Dewormer:        { bg: '#f0fdfa', accent: '#0d9488', soft: '#ccfbf1' },
  'Feed Additive': { bg: '#f7fee7', accent: '#65a30d', soft: '#ecfccb' },
  Other:           { bg: '#f8fafc', accent: '#475569', soft: '#e2e8f0' },
};

const GROUP_COLORS = {
  Mammals: { bg: '#fff7ed', accent: '#c2410c', soft: '#ffedd5', label: 'Mammals' },
  Birds:   { bg: '#fefce8', accent: '#a16207', soft: '#fef9c3', label: 'Birds' },
  Fish:    { bg: '#eff6ff', accent: '#1d4ed8', soft: '#dbeafe', label: 'Fish' },
  Mixed:   { bg: '#f0fdf4', accent: '#15803d', soft: '#dcfce7', label: 'Multi-group' },
};

function pickGroupColor(groups) {
  const g = (groups || []).filter(Boolean);
  if (g.length === 1) return GROUP_COLORS[g[0]] || GROUP_COLORS.Mixed;
  if (g.length > 1) return GROUP_COLORS.Mixed;
  return GROUP_COLORS.Mixed;
}

function medicineDrawing(unit, accent, soft) {
  const u = (unit || '').toLowerCase();
  if (u.includes('bolus') || u.includes('tablet') || u.includes('strip')) {
    return `
      <rect x='240' y='260' rx='26' ry='26' width='320' height='280' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <rect x='270' y='295' rx='14' ry='14' width='260' height='70' fill='#ffffff' stroke='${accent}' stroke-width='5'/>
      ${[0,1,2,3].map(i=>`<circle cx='${305+i*62}' cy='330' r='20' fill='${accent}' fill-opacity='0.25' stroke='${accent}' stroke-width='4'/>`).join('')}
      ${[0,1,2,3].map(i=>`<circle cx='${305+i*62}' cy='330' r='8' fill='${accent}' fill-opacity='0.55'/>`).join('')}
      <rect x='290' y='395' rx='8' ry='8' width='220' height='18' fill='${accent}' fill-opacity='0.18'/>
      <rect x='290' y='430' rx='8' ry='8' width='170' height='18' fill='${accent}' fill-opacity='0.12'/>
      <rect x='290' y='465' rx='8' ry='8' width='190' height='18' fill='${accent}' fill-opacity='0.12'/>`;
  }
  if (u.includes('vial') || u.includes('injection')) {
    return `
      <rect x='330' y='180' rx='10' ry='10' width='140' height='50' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <rect x='350' y='230' rx='6' ry='6' width='100' height='30' fill='#e2e8f0' stroke='${accent}' stroke-width='5'/>
      <path d='M335 260 h130 v190 c0 55 -25 90 -65 90 s-65 -35 -65 -90 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <rect x='350' y='340' rx='10' ry='10' width='100' height='120' fill='#ffffff' stroke='${accent}' stroke-width='4'/>
      <line x1='365' y1='375' x2='435' y2='375' stroke='${accent}' stroke-width='5' stroke-linecap='round'/>
      <line x1='365' y1='400' x2='420' y2='400' stroke='${accent}' stroke-width='4' stroke-linecap='round' opacity='0.7'/>
      <line x1='365' y1='425' x2='410' y2='425' stroke='${accent}' stroke-width='4' stroke-linecap='round' opacity='0.5'/>`;
  }
  return `
    <rect x='345' y='170' rx='10' ry='10' width='110' height='55' fill='${soft}' stroke='${accent}' stroke-width='8'/>
    <path d='M355 225 h90 v40 c30 15 45 40 45 80 v120 c0 45 -30 75 -75 75 h-30 c-45 0 -75 -30 -75 -75 V345 c0 -40 15 -65 45 -80 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
    <rect x='340' y='350' rx='10' ry='10' width='120' height='110' fill='#ffffff' stroke='${accent}' stroke-width='4'/>
    <line x1='360' y1='385' x2='440' y2='385' stroke='${accent}' stroke-width='5' stroke-linecap='round'/>
    <line x1='360' y1='410' x2='425' y2='410' stroke='${accent}' stroke-width='4' stroke-linecap='round' opacity='0.7'/>
    <line x1='360' y1='435' x2='415' y2='435' stroke='${accent}' stroke-width='4' stroke-linecap='round' opacity='0.5'/>`;
}

function foodDrawing(foodType, accent, soft) {
  const pouch = (foodType || '').toLowerCase().includes('wet');
  if (pouch) {
    return `
      <path d='M280 230 h240 l20 40 v240 c0 40 -30 70 -70 70 H330 c-40 0 -70 -30 -70 -70 V270 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <path d='M300 230 l20 -30 h160 l20 30' fill='#ffffff' stroke='${accent}' stroke-width='7'/>
      <rect x='325' y='340' rx='12' ry='12' width='150' height='120' fill='#ffffff' stroke='${accent}' stroke-width='4'/>
      <circle cx='400' cy='400' r='28' fill='${accent}' fill-opacity='0.18' stroke='${accent}' stroke-width='4'/>`;
  }
  return `
    <path d='M290 200 l45 -55 h130 l45 55 25 300 c2 30 -20 55 -50 55 H315 c-30 0 -52 -25 -50 -55 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
    <path d='M335 165 h130' stroke='${accent}' stroke-width='8' stroke-linecap='round'/>
    <path d='M320 215 h160' stroke='${accent}' stroke-width='5' opacity='0.35'/>
    <rect x='330' y='320' rx='14' ry='14' width='140' height='140' fill='#ffffff' stroke='${accent}' stroke-width='4'/>
    <path d='M370 390 c0 -20 15 -35 30 -35 s30 15 30 35 c0 25 -30 45 -30 45 s-30 -20 -30 -45 z' fill='${accent}' fill-opacity='0.18' stroke='${accent}' stroke-width='4'/>`;
}

function itemDrawing(name, accent, soft) {
  const n = (name || '').toLowerCase();
  if (n.includes('feeder') || n.includes('bowl') || n.includes('drinker') || n.includes('water')) {
    return `
      <ellipse cx='400' cy='470' rx='170' ry='35' fill='${accent}' fill-opacity='0.10'/>
      <path d='M250 320 h300 l-30 150 c-8 35 -35 55 -75 55 H355 c-40 0 -67 -20 -75 -55 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <ellipse cx='400' cy='320' rx='150' ry='35' fill='#ffffff' stroke='${accent}' stroke-width='8'/>
      <ellipse cx='400' cy='320' rx='120' ry='22' fill='${accent}' fill-opacity='0.08' stroke='${accent}' stroke-width='3'/>
      ${n.includes('drinker') ? `<rect x='520' y='220' rx='18' ry='18' width='40' height='160' fill='${soft}' stroke='${accent}' stroke-width='6'/><rect x='500' y='200' rx='10' ry='10' width='80' height='40' fill='${soft}' stroke='${accent}' stroke-width='6'/>` : ''}`;
  }
  if (n.includes('collar')) {
    return `
      <path d='M250 360 c0 -90 70 -150 150 -150 s150 60 150 150' fill='none' stroke='${accent}' stroke-width='28' stroke-linecap='round'/>
      <path d='M250 360 c0 -90 70 -150 150 -150 s150 60 150 150' fill='none' stroke='${soft}' stroke-width='14' stroke-linecap='round'/>
      <rect x='365' y='470' rx='10' ry='10' width='70' height='55' fill='${soft}' stroke='${accent}' stroke-width='6'/>
      <circle cx='400' cy='497' r='10' fill='${accent}' fill-opacity='0.35' stroke='${accent}' stroke-width='4'/>`;
  }
  if (n.includes('leash')) {
    return `
      <path d='M260 500 C260 380 320 340 380 340 C450 340 470 400 430 430 C390 460 350 430 370 390 C400 330 500 320 540 260' fill='none' stroke='${accent}' stroke-width='16' stroke-linecap='round'/>
      <rect x='520' y='210' rx='12' ry='12' width='50' height='70' fill='${soft}' stroke='${accent}' stroke-width='7'/>
      <path d='M530 210 v-25 c0 -20 30 -20 30 0 v25' fill='none' stroke='${accent}' stroke-width='7'/>`;
  }
  if (n.includes('syringe')) {
    return `
      <rect x='250' y='340' rx='8' ry='8' width='260' height='70' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <rect x='510' y='355' rx='4' ry='4' width='70' height='40' fill='#e2e8f0' stroke='${accent}' stroke-width='6'/>
      <line x1='580' y1='375' x2='640' y2='375' stroke='${accent}' stroke-width='6' stroke-linecap='round'/>
      <rect x='200' y='330' rx='6' ry='6' width='50' height='90' fill='#e2e8f0' stroke='${accent}' stroke-width='6'/>
      <line x1='170' y1='375' x2='200' y2='375' stroke='${accent}' stroke-width='8' stroke-linecap='round'/>
      ${[0,1,2,3,4,5].map(i=>`<line x1='${290+i*35}' y1='350' x2='${290+i*35}' y2='${i%2===0?380:370}' stroke='${accent}' stroke-width='4' stroke-linecap='round'/>`).join('')}`;
  }
  if (n.includes('thermometer')) {
    return `
      <rect x='375' y='170' rx='28' ry='28' width='50' height='300' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <circle cx='400' cy='500' r='55' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <circle cx='400' cy='500' r='32' fill='${accent}' fill-opacity='0.35'/>
      <rect x='392' y='280' rx='8' ry='8' width='16' height='190' fill='${accent}' fill-opacity='0.35'/>
      ${[0,1,2,3,4,5].map(i=>`<line x1='425' y1='${220+i*40}' x2='${i%2===0?450:440}' y2='${220+i*40}' stroke='${accent}' stroke-width='4' stroke-linecap='round'/>`).join('')}`;
  }
  if (n.includes('glove')) {
    return `
      <path d='M300 520 v-170 c0 -20 30 -20 30 0 v-70 c0 -20 30 -20 30 0 v-30 c0 -20 30 -20 30 0 v30 c0 -20 30 -20 30 0 v70 l30 -40 c15 -20 40 0 25 25 l-55 90 v95 z' fill='${soft}' stroke='${accent}' stroke-width='8' stroke-linejoin='round'/>
      <path d='M300 430 h150' stroke='${accent}' stroke-width='5' opacity='0.35'/>`;
  }
  if (n.includes('brush') || n.includes('groom')) {
    return `
      <rect x='290' y='330' rx='30' ry='30' width='220' height='130' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <rect x='360' y='190' rx='18' ry='18' width='80' height='160' fill='#fde68a' stroke='${accent}' stroke-width='7'/>
      ${[0,1,2,3,4].map(i=>[0,1,2].map(j=>`<line x1='${320+i*40}' y1='${360+j*28}' x2='${315+i*40}' y2='${385+j*28}' stroke='${accent}' stroke-width='4' stroke-linecap='round'/>`).join('')).join('')}`;
  }
  if (n.includes('cage')) {
    return `
      <path d='M280 250 h240 v260 c0 20 -15 35 -35 35 H315 c-20 0 -35 -15 -35 -35 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <path d='M280 250 c0 -60 54 -110 120 -110 s120 50 120 110' fill='none' stroke='${accent}' stroke-width='8'/>
      ${[0,1,2,3,4,5,6].map(i=>`<line x1='${310+i*30}' y1='250' x2='${310+i*30}' y2='545' stroke='${accent}' stroke-width='4' opacity='0.55'/>`).join('')}
      <rect x='370' y='500' rx='6' ry='6' width='60' height='45' fill='#ffffff' stroke='${accent}' stroke-width='5'/>
      <circle cx='415' cy='522' r='4' fill='${accent}'/>`;
  }
  if (n.includes('net')) {
    return `
      <path d='M520 220 L360 380' stroke='${accent}' stroke-width='12' stroke-linecap='round'/>
      <path d='M360 380 C300 430 280 500 330 540 C390 580 470 560 500 490 Z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <path d='M340 430 l120 90 M320 470 l130 80 M345 510 l90 50 M390 400 l100 90' stroke='${accent}' stroke-width='3' opacity='0.45'/>
      <path d='M370 390 l-30 120 M410 405 l-20 130 M450 430 l-10 110' stroke='${accent}' stroke-width='3' opacity='0.45'/>`;
  }
  if (n.includes('pump') || n.includes('air')) {
    return `
      <rect x='260' y='320' rx='30' ry='30' width='220' height='150' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <circle cx='370' cy='395' r='45' fill='#ffffff' stroke='${accent}' stroke-width='6'/>
      <circle cx='370' cy='395' r='18' fill='${accent}' fill-opacity='0.2' stroke='${accent}' stroke-width='4'/>
      <rect x='480' y='360' rx='8' ry='8' width='90' height='30' fill='#e2e8f0' stroke='${accent}' stroke-width='6'/>
      <path d='M570 375 c30 0 30 -60 60 -60' fill='none' stroke='${accent}' stroke-width='6' stroke-linecap='round'/>`;
  }
  if (n.includes('litter')) {
    return `
      <path d='M240 340 h320 l-35 170 c-5 25 -25 40 -55 40 H330 c-30 0 -50 -15 -55 -40 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <path d='M255 340 l15 -50 h260 l15 50' fill='#ffffff' stroke='${accent}' stroke-width='8'/>
      <ellipse cx='400' cy='340' rx='160' ry='28' fill='#ffffff' stroke='${accent}' stroke-width='6'/>`;
  }
  if (n.includes('shampoo')) {
    return `
      <path d='M360 180 h80 v40 h-15 v35 c35 15 55 45 55 90 v130 c0 45 -30 75 -75 75 h-10 c-45 0 -75 -30 -75 -75 V345 c0 -45 20 -75 55 -90 v-35 h-15 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
      <rect x='380' y='160' rx='8' ry='8' width='40' height='25' fill='${accent}' fill-opacity='0.35' stroke='${accent}' stroke-width='5'/>
      <rect x='345' y='360' rx='12' ry='12' width='110' height='100' fill='#ffffff' stroke='${accent}' stroke-width='4'/>`;
  }
  if (n.includes('clipper') || n.includes('nail')) {
    return `
      <path d='M290 470 l90 -160 l40 20 l-80 170 z' fill='${soft}' stroke='${accent}' stroke-width='7'/>
      <path d='M510 470 l-90 -160 l-40 20 l80 170 z' fill='${soft}' stroke='${accent}' stroke-width='7'/>
      <circle cx='400' cy='320' r='18' fill='#e2e8f0' stroke='${accent}' stroke-width='6'/>
      <path d='M350 310 l50 -90 l50 90' fill='none' stroke='${accent}' stroke-width='8' stroke-linecap='round'/>`;
  }
  return `
    <path d='M260 280 l140 -80 140 80 v180 l-140 80 -140 -80 z' fill='${soft}' stroke='${accent}' stroke-width='8'/>
    <path d='M400 200 v180' stroke='${accent}' stroke-width='6'/>
    <path d='M260 280 l140 80 140 -80' stroke='${accent}' stroke-width='6'/>
    <rect x='340' y='360' rx='10' ry='10' width='120' height='70' fill='#ffffff' stroke='${accent}' stroke-width='4' opacity='0.9'/>`;
}

function buildSvg(product, groups) {
  const type = product.product_type || 'medicine';
  const nameLines = wrapText(product.name, 28, 3);
  const brand = (product.brand || '').trim();
  const pack = (product.pack_size || '').trim();
  const unit = (product.unit || '').trim();
  const category = (product.category || 'Other').trim();
  const foodType = (product.food_type || '').trim();

  let palette, drawing, subtitle, badge;
  if (type === 'medicine') {
    palette = CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;
    drawing = medicineDrawing(unit, palette.accent, palette.soft);
    subtitle = [brand, pack].filter(Boolean).join(' • ') || category;
    badge = category;
  } else if (type === 'pet_food') {
    palette = pickGroupColor(groups);
    drawing = foodDrawing(foodType, palette.accent, palette.soft);
    subtitle = [brand, pack, foodType].filter(Boolean).join(' • ') || 'Pet Food';
    badge = foodType ? `${foodType} Feed` : 'Pet Food';
  } else {
    palette = pickGroupColor(groups);
    drawing = itemDrawing(product.name, palette.accent, palette.soft);
    subtitle = [brand, pack].filter(Boolean).join(' • ') || 'Shop Item';
    badge = category || 'Item';
  }

  const nameStartY = 640;
  const nameSvg = nameLines.map((line, i) =>
    `<text x='400' y='${nameStartY + i * 42}' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' font-size='34' font-weight='700' fill='#1f2937'>${esc(line)}</text>`
  ).join('\n    ');
  const subtitleY = nameStartY + nameLines.length * 42 + 10;

  return `<?xml version='1.0' encoding='UTF-8'?>
<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800' viewBox='0 0 800 800'>
  <defs>
    <linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0%' stop-color='${palette.bg}'/>
      <stop offset='100%' stop-color='#ffffff'/>
    </linearGradient>
  </defs>
  <rect width='800' height='800' fill='url(#bg)'/>
  <rect x='24' y='24' width='752' height='752' rx='36' fill='none' stroke='${palette.accent}' stroke-opacity='0.12' stroke-width='2'/>
  <circle cx='400' cy='360' r='235' fill='${palette.accent}' fill-opacity='0.06'/>
  <circle cx='400' cy='360' r='185' fill='${palette.accent}' fill-opacity='0.05'/>
  <g>${drawing}</g>
  <rect x='40' y='40' rx='18' ry='18' width='${Math.max(120, badge.length * 13 + 36)}' height='44' fill='${palette.soft}' stroke='${palette.accent}' stroke-opacity='0.25' stroke-width='2'/>
  <text x='58' y='69' font-family='Arial, Helvetica, sans-serif' font-size='22' font-weight='700' fill='${palette.accent}'>${esc(badge)}</text>
  ${nameSvg}
  <text x='400' y='${Math.min(subtitleY, 770)}' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' font-size='24' fill='#64748b'>${esc(subtitle)}</text>
</svg>`;
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'veterinary_shop_db',
  });

  try {
    const [rows] = await conn.execute(
      `SELECT m.medicine_id, m.name, m.product_type, m.category, m.brand, m.pack_size, m.food_type, m.unit, m.image_url
       FROM medicines m ORDER BY m.product_type, m.medicine_id`
    );
    const [groupRows] = await conn.execute('SELECT medicine_id, animal FROM product_animals ORDER BY animal');
    const groupMap = new Map();
    for (const r of groupRows) {
      if (!groupMap.has(r.medicine_id)) groupMap.set(r.medicine_id, []);
      groupMap.get(r.medicine_id).push(r.animal);
    }

    let generated = 0;
    let skipped = 0;
    const updated = [];

    for (const product of rows) {
      if (isRealImage(product.image_url)) {
        skipped++;
        continue;
      }
      const slug = `${slugify(product.name) || 'product'}`;
      const fileName = `${slug}.png`;
      const filePath = path.join(OUT_DIR, fileName);
      const publicUrl = `/uploads/products/${fileName}`;
      const svg = buildSvg(product, groupMap.get(product.medicine_id) || []);
      await sharp(Buffer.from(svg)).png().toFile(filePath);
      await conn.execute('UPDATE medicines SET image_url = ? WHERE medicine_id = ?', [publicUrl, product.medicine_id]);
      generated++;
      updated.push({ medicine_id: product.medicine_id, name: product.name, product_type: product.product_type, image_url: publicUrl });
    }

    const [counts] = await conn.execute(
      `SELECT product_type, COUNT(*) AS total,
              SUM(image_url IS NULL OR image_url = '') AS missing
       FROM medicines GROUP BY product_type ORDER BY product_type`
    );

    console.log(JSON.stringify({ generated, skipped_real_images: skipped, outDir: OUT_DIR, counts, updated }, null, 2));
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
