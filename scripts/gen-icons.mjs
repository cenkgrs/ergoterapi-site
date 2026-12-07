// Favicon / PWA ikonlarını favicon.svg'den üretir: node scripts/gen-icons.mjs
import sharp from 'sharp';
import fs from 'node:fs';
const svg = fs.readFileSync('public/favicon.svg');
const out = 'public/icons';
const sizes = { 'icon-96.png': 96, 'icon-192.png': 192, 'icon-512.png': 512, 'apple-touch-icon.png': 180 };
for (const [name, size] of Object.entries(sizes)) await sharp(svg, { density: 400 }).resize(size, size).png().toFile(`${out}/${name}`);
// maskable: güvenli alan için kenar boşluklu, dolu arka plan
const inner = await sharp(svg, { density: 400 }).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#004225' } }).composite([{ input: inner, gravity: 'center' }]).png().toFile(`${out}/icon-maskable-512.png`);
console.log('ikonlar üretildi');
