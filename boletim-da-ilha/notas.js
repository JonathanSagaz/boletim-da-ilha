const fs=require('fs');const P=__dirname+'/';
eval(fs.readFileSync(P+'model.js','utf8')+';globalThis.M={spotDay,hourEval,DEFAULT_W}');
const fc=JSON.parse(fs.readFileSync(P+(process.env.FC||'forecast_latest.json')));const day=process.argv[2];
const W=M.DEFAULT_W;
for(const f of fs.readdirSync(P+'spots')){const sp=JSON.parse(fs.readFileSync(P+'spots/'+f));const r=M.spotDay(fc,sp,day,W);if(!r.best)continue;
 const m=r.best.mid;console.log(sp.name.padEnd(18),r.best.avg.toFixed(1),`${r.best.from}-${r.best.to}h`,'H',m.H.toFixed(2),'p',m.p.toFixed(1),'dir',m.dir.toFixed(0),'wind',m.we.kind,m.we.level,(m.wind.s*1.852).toFixed(0)+'km/h@'+m.wind.d.toFixed(0),'parts',Object.entries(m.parts).map(([k,v])=>k+'='+v.toFixed(2)).join(' '));}
if(process.argv[3]){for(const id of process.argv[3].split(',')){const sp=JSON.parse(fs.readFileSync(P+'spots/'+id+'.json'));const r=M.spotDay(fc,sp,day,W);console.log('--',sp.name);
for(const h of r.hrs){if(+h.t.slice(11,13)<5)continue;console.log(h.t.slice(11,16),h.score.toFixed(1),'H',h.H.toFixed(2),'p',h.p.toFixed(1),'d',h.dir.toFixed(0),'w',(h.wind.s*1.852).toFixed(0)+'@'+h.wind.d.toFixed(0),'g',(h.wind.g*1.852).toFixed(0),h.we.kind,Object.entries(h.parts).map(([k,v])=>k[0]+v.toFixed(2)).join(' '))}}}
