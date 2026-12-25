import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
const freePort=()=>new Promise((resolve,reject)=>{const s=createServer();s.on('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port));});});
test('Registration, JWT access, catalog CRUD and reservation workflow',async(t)=>{
 const data=mkdtempSync(join(tmpdir(),'aevum-test-')), port=await freePort(), env={...process.env,AEVUM_DATA_DIR:data,PORT:String(port)};
 const setup=spawnSync(process.execPath,['server/admin.mjs','admin@test.example'],{env,input:'ExampleAdmin123!\n',encoding:'utf8'});
 assert.equal(setup.status,0,setup.stderr);
 const child=spawn(process.execPath,['server/index.mjs'],{env,stdio:'ignore'});
 t.after(async()=>{child.kill();if(child.exitCode===null)await new Promise(r=>child.once('exit',r));rmSync(data,{recursive:true,force:true});});
 const base='http://127.0.0.1:'+port+'/api';
 for(let i=0;i<100;i++){try{if((await fetch(base+'/health')).ok)break}catch{}await new Promise(r=>setTimeout(r,50));}
 async function request(path,method='GET',body,token){
  const response=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
  return {status:response.status,data:response.status===204?null:await response.json()};
 }
 const list=await request('/watches');assert.equal(list.status,200);assert.equal(list.data.length,15);
 assert.equal((await request('/auth/register','POST',{name:'X',email:'invalid',password:'short'})).status,400);
 const registered=await request('/auth/register','POST',{name:'Customer',email:'customer@test.example',password:'ExampleCustomer123!',role:'admin'});assert.equal(registered.status,201);assert.equal(registered.data.user.role,'customer');const customer=registered.data.token;
 assert.equal((await request('/auth/register','POST',{name:'Again',email:'customer@test.example',password:'ExampleCustomer123!'})).status,409);
 const second=await request('/auth/register','POST',{name:'Second',email:'second@test.example',password:'ExampleCustomer123!'});const other=second.data.token;
 assert.equal((await request('/auth/me','GET',undefined,'fake')).status,401);
 assert.equal((await request('/auth/me','GET',undefined,customer)).status,200);
 assert.equal((await request('/auth/login','POST',{email:'customer@test.example',password:'incorrect'})).status,401);
 assert.equal((await request('/watches','POST',list.data[0],customer)).status,403);
 const login=await request('/auth/login','POST',{email:'admin@test.example',password:'ExampleAdmin123!'});assert.equal(login.status,200);assert.equal(login.data.user.role,'admin');const admin=login.data.token;
 const created=await request('/watches','POST',{...list.data[0],name:'Testing watch'},admin);assert.equal(created.status,201);const watchId=created.data.id;
 const updated=await request('/watches/'+watchId,'PATCH',{price:900},admin);assert.equal(updated.status,200);assert.equal(updated.data.price,900);
 assert.equal((await request('/reservations','POST',{watchId,dial:'#e8d8b6'},undefined)).status,401);
 const reserved=await request('/reservations','POST',{watchId,dial:'#e8d8b6',note:'Test note'},customer);assert.equal(reserved.status,201);const id=reserved.data.id;
 assert.equal((await request('/reservations','POST',{watchId,dial:'#e8d8b6'},customer)).status,409);
 assert.equal((await request('/reservations','GET',undefined,other)).data.length,0);
 assert.equal((await request('/reservations/'+id+'/cancel','PATCH',{},other)).status,404);
 assert.equal((await request('/admin/reservations','GET',undefined,customer)).status,403);
 assert.equal((await request('/admin/reservations/'+id,'PATCH',{status:'approved'},admin)).data.status,'approved');
 assert.equal((await request('/watches/'+watchId,'DELETE',undefined,admin)).status,204);
 assert.equal((await request('/watches/'+watchId)).status,404);
 assert.equal((await request('/reservations','GET',undefined,customer)).data[0].watchName,'Testing watch');
 assert.equal((await request('/reservations/'+id+'/cancel','PATCH',{},customer)).data.status,'cancelled');
 assert.equal((await request('/auth/logout','POST',{},customer)).status,204);
 assert.equal((await request('/auth/me','GET',undefined,customer)).status,401);
});
