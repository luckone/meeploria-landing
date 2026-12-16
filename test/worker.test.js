import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {Miniflare,convertV4MiniflareOptions} from 'miniflare'
import {readFileSync} from 'node:fs'
const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'))
const mf=new Miniflare(convertV4MiniflareOptions({
  modules:true,scriptPath:config.main,compatibilityDate:config.compatibility_date,
  serviceBindings:{ASSETS:async()=>new Response("0123456789")},
  d1Databases:['DB'],ratelimits:Object.fromEntries(config.ratelimits.map(r=>[r.name,{simple:r.simple,namespace_id:r.namespace_id}]))
}))
after(()=>mf.dispose())
const origin='https://meeploria.com'
const get=path=>mf.dispatchFetch(origin+path)
const post=(path,body,headers={})=>mf.dispatchFetch(origin+'/api/'+path,{
  method:'POST',headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify({lang:'en',...body})
})
test('first signup initializes D1 and repeated addresses disclose no membership status',async()=>{
 const email='Pilot+uk@example.org'
 const res=await post('waitlist',{email,lang:'uk'})
 assert.equal(res.status,200)
 assert.deepEqual(await res.json(),{ok:true})
 assert.deepEqual(await (await post('waitlist',{email:email.toLowerCase()})).json(),{ok:true})
 const db=await mf.getD1Database('DB')
 assert.deepEqual((await db.prepare('SELECT email,language FROM waitlist').all()).results,[{email:email.toLowerCase(),language:'uk'}])
 assert.deepEqual(await (await get('/api/health')).json(),{ok:true})
})
test('rejects invalid, oversized and cross-origin requests',async()=>{
 for(const email of ['bad','x@-host.test','test..user@example.org','x'.repeat(2500)])assert.equal((await post('waitlist',{email})).status,400)
 assert.equal((await post('waitlist',{email:'a@example.org'},{origin:'https://example.org'})).status,403)
})
test('no public dashboard, waitlist read or database access',async()=>{
 for(const path of ['/insights','/api/summary','/src/worker.js','/.dev.vars'])assert.equal((await get(path)).status,404)
 assert.equal((await get('/api/waitlist')).status,405)
})
test('counters store only approved fields and respect opt-outs',async()=>{
 const event='view'
 for(const headers of [{},{},{DNT:'1'},{'Sec-GPC':'1'}])assert.equal((await post('count',{event},headers)).status,200)
 assert.equal((await post('count',{event:'invalid'})).status,400)
 assert.equal((await post('count',{event,detail:'person@example.org'})).status,400)
 assert.equal((await post('count',{event:'game_preview',detail:0})).status,200)
 const db=await mf.getD1Database('DB')
 assert.deepEqual((await db.prepare('SELECT event,detail,total FROM counts ORDER BY event').all()).results,[
  {event:'game_preview',detail:'0',total:1},{event:'view',detail:'',total:2}])
})
test('trailer handles initial probes, seeking, suffixes and invalid offsets',async()=>{
 for (const [range,status,expected] of [['0-1',206,'01'],['7-',206,'789'],['-3',206,'789'],['12-',416,'']]){
  const res=await mf.dispatchFetch(origin+'/promo.mp4',{headers:{range:'bytes='+range}})
  assert.equal(res.status,status)
  assert.equal(await res.text(),expected)
 }
})
