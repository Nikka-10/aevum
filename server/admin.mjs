import { createInterface } from 'node:readline/promises';
import { db, hashPassword } from './db.mjs';
const email=process.argv[2]?.trim().toLowerCase();
if(!email||email.length>254||!/^\S+@\S+\.\S+$/.test(email)){console.error('Usage: npm run admin -- admin@example.com');process.exit(1);}
const rl=createInterface({input:process.stdin,output:process.stdout});
const password=await rl.question('Admin password (8–128 characters; visible in local terminal): ');
rl.close();
if(password.length<8||password.length>128){console.error('Invalid password length.');process.exit(1);}
if(db.prepare('SELECT id FROM users WHERE email=?').get(email)){console.error('Email already exists. Use a new admin email.');process.exit(1);}
db.prepare("INSERT INTO users(name,email,passwordHash,role) VALUES(?,?,?,'admin')").run('Administrator',email,hashPassword(password));
console.log('Administrator created: '+email);
