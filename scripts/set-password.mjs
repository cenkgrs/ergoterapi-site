// Panel şifresini değiştirir: npm run set-password
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
const dir = path.resolve(process.env.DATA_DIR || './data');
const file = path.join(dir, 'auth.json');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const pw = (await rl.question('Yeni panel şifresi (en az 10 karakter): ')).trim();
rl.close();
if (pw.length < 10) { console.error('Şifre çok kısa.'); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
// envFp korunur: aynı ADMIN_PASSWORD ile yeniden başlatma bu şifreyi ezmez.
const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
fs.writeFileSync(file, JSON.stringify({ ...prev, hash, salt, secret: crypto.randomBytes(32).toString('hex') }), { mode: 0o600 });
console.log('Şifre kaydedildi. Açık oturumlar sonlandırıldı. Sunucuyu yeniden başlatmanıza gerek yok.');
