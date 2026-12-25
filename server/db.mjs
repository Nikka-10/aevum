import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { watches } from './seed.mjs';
const dir=resolve(process.env.AEVUM_DATA_DIR || 'server/data');
mkdirSync(dir,{recursive:true});
const db = new DatabaseSync(resolve(dir,'aevum.sqlite'));
db.exec(`
PRAGMA foreign_keys=ON;
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, passwordHash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer','admin')));
CREATE TABLE IF NOT EXISTS watches(id TEXT PRIMARY KEY, data TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS reservations(id INTEGER PRIMARY KEY, userId INTEGER NOT NULL REFERENCES users(id), watchId TEXT NOT NULL REFERENCES watches(id), watchName TEXT NOT NULL, price INTEGER NOT NULL, dial TEXT NOT NULL, note TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled','completed')), createdAt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,userId INTEGER NOT NULL REFERENCES users(id),expires INTEGER NOT NULL);
`);
const seed = db.prepare('INSERT OR IGNORE INTO watches(id,data) VALUES (?,?)');
for (const watch of watches) seed.run(watch.id,JSON.stringify(watch));
const secretFile=resolve(dir,'jwt-secret');
if (!existsSync(secretFile)) { try { writeFileSync(secretFile,randomBytes(48).toString('hex'),{mode:0o600,flag:'wx'}); } catch(e){if(e.code!=='EEXIST')throw e;} }
export const jwtSecret=process.env.JWT_SECRET || readFileSync(secretFile,'utf8');
export function hashPassword(password) { const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex'); }
export function checkPassword(password,stored) { try {const [salt,key]=stored.split(':');return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(password,salt,64));}catch{return false;} }
export function publicUser(user){return {id:user.id,name:user.name,email:user.email,role:user.role};}
export {db};
