// Run with Node.js 18+ and STAFF_KEY set in your environment.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {freshService,serviceAction,serviceView}=require('./service.cjs');
const staffKey=process.env.STAFF_KEY;
if(!staffKey||staffKey.length<12)throw Error('Set STAFF_KEY to a secret of at least 12 characters.');
const directory=process.env.DATA_DIR||path.join(__dirname,'data');
fs.mkdirSync(directory,{recursive:true});
const file=path.join(directory,'service.json');
let state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):freshService();
function authorised(value){const digest=v=>crypto.createHash('sha256').update(v).digest();return crypto.timingSafeEqual(digest(staffKey),digest(value||''))}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
function listener(staffSite){return http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname!==(staffSite?'/staff-api':'/api')){
 const pages=staffSite?{'/':'staff.html','/tables.html':'tables.html'}:{'/':'index.html','/index.html':'index.html'};
 if(req.method!=='GET'||!Object.hasOwn(pages,url.pathname)){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(fs.readFileSync(path.join(__dirname,pages[url.pathname])));return}
 const staff=staffSite&&authorised(req.headers['x-staff']);
 if(staffSite&&!staff){json(res,401,{error:'Enter the staff access key.'});return}
 const table=url.searchParams.get('table');
 if(!/^[1-9]\d{0,2}$/.test(table||'')){json(res,400,{error:'Invalid table.'});return}
 if(req.method==='POST'){
 if(!req.headers['content-type']?.startsWith('application/json')){json(res,415,{error:'Use JSON.'});return}
 let body='';for await(const chunk of req){body+=chunk;if(body.length>32000){json(res,413,{error:'Order too large.'});return}}
 const action=JSON.parse(body);if(!staff&&action.table!==table)throw Error('Table mismatch.');
 const next=structuredClone(state);
 serviceAction(next,action,staff);
 fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600});fs.renameSync(file+'.tmp',file);state=next;
 }else if(req.method!=='GET'){json(res,405,{error:'Method unavailable.'});return}
 json(res,200,{model:serviceView(state,table,staff),staff});
 }catch(error){json(res,400,{error:error.code?'Could not save this change.':error.message})}
})}
listener(true).listen(Number(process.env.STAFF_PORT||8081),process.env.HOST||'0.0.0.0');
listener(false).listen(Number(process.env.PORT||8080),process.env.HOST||'0.0.0.0');
