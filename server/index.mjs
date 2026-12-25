import express from 'express';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { db, jwtSecret, hashPassword, checkPassword, publicUser } from './db.mjs';

const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'32kb'}));
const fail=(res,status,message)=>res.status(status).json({message});
const emailValid=e=>typeof e==='string' && e.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const passwordValid=p=>typeof p==='string'&&p.length>=8&&p.length<=128;
const text=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max;
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const validNumber=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const findUser=id=>db.prepare('SELECT * FROM users WHERE id=?').get(id);
function session(user){
 const id=randomUUID(), expires=Math.floor(Date.now()/1000)+3600;
 db.prepare('DELETE FROM sessions WHERE expires<=?').run(Math.floor(Date.now()/1000));
 db.prepare('INSERT INTO sessions(id,userId,expires) VALUES(?,?,?)').run(id,user.id,expires);
 const token=jwt.sign({role:user.role},jwtSecret,{algorithm:'HS256',subject:String(user.id),jwtid:id,expiresIn:'1h',issuer:'aevum',audience:'aevum-web'});
 return {token,user:publicUser(user),expiresAt:expires*1000};
}
function auth(req,res,next){
 const header=req.headers.authorization;
 if(!header?.startsWith('Bearer '))return fail(res,401,'Please sign in.');
 try{
  const payload=jwt.verify(header.slice(7),jwtSecret,{algorithms:['HS256'],issuer:'aevum',audience:'aevum-web'});
  const row=db.prepare('SELECT userId FROM sessions WHERE id=? AND expires>?').get(payload.jti,Math.floor(Date.now()/1000));
  if(!row||String(row.userId)!==payload.sub)return fail(res,401,'Session expired. Please sign in.');
  const user=findUser(row.userId);if(!user)return fail(res,401,'Account not found.');
  req.user=user;req.sessionId=payload.jti;next();
 }catch{return fail(res,401,'Invalid or expired session.');}
}
function admin(req,res,next){if(req.user.role!=='admin')return fail(res,403,'Administrator access required.');next();}
app.get('/api/health',(_,res)=>res.json({ok:true}));
app.post('/api/auth/register',(req,res)=>{
 const {name,email,password}=req.body??{};
 if(!text(name,80)||!emailValid(email)||!passwordValid(password))return fail(res,400,'Enter a name, valid email and password of 8–128 characters.');
 const normalized=email.trim().toLowerCase();
 if(db.prepare('SELECT id FROM users WHERE email=?').get(normalized))return fail(res,409,'Email is already registered.');
 const result=db.prepare('INSERT INTO users(name,email,passwordHash,role) VALUES(?,?,?,?)').run(name.trim(),normalized,hashPassword(password),'customer');
 res.status(201).json(session(findUser(Number(result.lastInsertRowid))));
});
app.post('/api/auth/login',(req,res)=>{
 const {email,password}=req.body??{};
 if(!emailValid(email)||!passwordValid(password))return fail(res,401,'Invalid email or password.');
 const user=db.prepare('SELECT * FROM users WHERE email=?').get(email.trim().toLowerCase());
 if(!user||!checkPassword(password,user.passwordHash))return fail(res,401,'Invalid email or password.');
 res.json(session(user));
});
app.get('/api/auth/me',auth,(req,res)=>res.json(publicUser(req.user)));
app.post('/api/auth/logout',auth,(req,res)=>{db.prepare('DELETE FROM sessions WHERE id=?').run(req.sessionId);res.status(204).end();});
const readWatch=id=>db.prepare('SELECT * FROM watches WHERE id=? AND active=1').get(id);
const listWatches=()=>db.prepare('SELECT data FROM watches WHERE active=1 ORDER BY rowid').all().map(r=>JSON.parse(r.data));
function validateWatch(body){
 if(!body||!text(body.name,80)||!text(body.series,80)||!text(body.movement,80)||!text(body.caseMaterial,80)||!text(body.description,1500)
 ||!validNumber(body.price,1,1000000)||!validNumber(body.diameter,20,70)||!validNumber(body.reserve,1,1000)||!validNumber(body.water,0,3000)
 ||![body.dial,body.metal,body.strap].every(hex)||!['left','center','right','custom'].includes(body.photoPosition))return null;
 const {name,series,price,movement,caseMaterial,diameter,reserve,water,dial,metal,strap,description,photoPosition}=body;
 return {name:name.trim(),series:series.trim(),price,movement:movement.trim(),caseMaterial:caseMaterial.trim(),diameter,reserve,water,dial,metal,strap,description:description.trim(),photoPosition};
}
app.get('/api/watches',(_,res)=>res.json(listWatches()));
app.get('/api/watches/:id',(req,res)=>{const row=readWatch(req.params.id);return row?res.json(JSON.parse(row.data)):fail(res,404,'Timepiece not found.');});
app.post('/api/watches',auth,admin,(req,res)=>{
 const value=validateWatch(req.body);if(!value)return fail(res,400,'Check all watch details.');
 const watch={...value,id:randomUUID()};db.prepare('INSERT INTO watches(id,data) VALUES(?,?)').run(watch.id,JSON.stringify(watch));res.status(201).json(watch);
});
app.patch('/api/watches/:id',auth,admin,(req,res)=>{
 const row=readWatch(req.params.id);if(!row)return fail(res,404,'Timepiece not found.');
 const value=validateWatch({...JSON.parse(row.data),...req.body});if(!value)return fail(res,400,'Check all watch details.');
 const watch={...value,id:row.id};db.prepare('UPDATE watches SET data=? WHERE id=?').run(JSON.stringify(watch),row.id);res.json(watch);
});
app.delete('/api/watches/:id',auth,admin,(req,res)=>{
 const result=db.prepare('UPDATE watches SET active=0 WHERE id=? AND active=1').run(req.params.id);return result.changes?res.status(204).end():fail(res,404,'Timepiece not found.');
});
const reservationsQuery='SELECT r.*,u.name AS customerName,u.email AS customerEmail FROM reservations r JOIN users u ON r.userId=u.id';
app.get('/api/reservations',auth,(req,res)=>res.json(db.prepare(reservationsQuery+' WHERE r.userId=? ORDER BY r.id DESC').all(req.user.id)));
app.post('/api/reservations',auth,(req,res)=>{
 const {watchId,dial,note=''}=req.body??{};
 if(typeof watchId!=='string'||!hex(dial)||typeof note!=='string'||note.length>500)return fail(res,400,'Select a watch and valid dial; note must be at most 500 characters.');
 const row=readWatch(watchId);if(!row)return fail(res,404,'Timepiece not found.');
 const watch=JSON.parse(row.data);
 if(![watch.dial,'#e8d8b6','#143b50','#171b19'].includes(dial))return fail(res,400,'Dial finish is not available.');
 if(db.prepare("SELECT id FROM reservations WHERE userId=? AND watchId=? AND status IN ('pending','approved')").get(req.user.id,watchId))return fail(res,409,'You already have an active reservation for this timepiece.');
 const result=db.prepare('INSERT INTO reservations(userId,watchId,watchName,price,dial,note,createdAt) VALUES(?,?,?,?,?,?,?)').run(req.user.id,watchId,watch.name,watch.price,dial,note.trim(),new Date().toISOString());
 res.status(201).json(db.prepare(reservationsQuery+' WHERE r.id=?').get(Number(result.lastInsertRowid)));
});
app.patch('/api/reservations/:id/cancel',auth,(req,res)=>{
 const result=db.prepare("UPDATE reservations SET status='cancelled' WHERE id=? AND userId=? AND status IN ('pending','approved')").run(req.params.id,req.user.id);
 if(!result.changes)return fail(res,404,'Active reservation not found.');
 res.json(db.prepare(reservationsQuery+' WHERE r.id=?').get(req.params.id));
});
app.get('/api/admin/reservations',auth,admin,(_,res)=>res.json(db.prepare(reservationsQuery+' ORDER BY r.id DESC').all()));
app.patch('/api/admin/reservations/:id',auth,admin,(req,res)=>{
 const status=req.body?.status, row=db.prepare('SELECT * FROM reservations WHERE id=?').get(req.params.id);
 if(!row)return fail(res,404,'Reservation not found.');
 if(!({pending:['approved','rejected'],approved:['completed','cancelled']}[row.status]??[]).includes(status))return fail(res,400,'Invalid status transition.');
 db.prepare('UPDATE reservations SET status=? WHERE id=?').run(status,row.id);res.json(db.prepare(reservationsQuery+' WHERE r.id=?').get(row.id));
});
app.use('/api',(_,res)=>fail(res,404,'Endpoint not found.'));
app.use((err,req,res,next)=>{if(err instanceof SyntaxError&&err.status===400)return fail(res,400,'Invalid JSON.');console.error(err);return fail(res,500,'Unexpected server error.');});
const port=Number(process.env.PORT||3000);
app.listen(port,'127.0.0.1',()=>console.log('AEVUM API listening at http://127.0.0.1:'+port));
