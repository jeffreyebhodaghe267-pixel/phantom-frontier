// Phantom Frontier online server. Run: npm install && npm start
const http=require('http'),fs=require('fs'),path=require('path');
const {WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,MAX=+(process.env.MAX_PLAYERS||24);
const GAME=path.join(__dirname,'index.html');
const server=http.createServer((req,res)=>{
  const u=(req.url||'/').split('?')[0];
  if(u==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});res.end('phantom-ok');return}
  if(u==='/'||u==='/index.html'){fs.readFile(GAME,(e,d)=>{if(e){res.writeHead(500);res.end('index.html missing');return}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});res.end(d)});return}
  res.writeHead(404);res.end('not found');
});
const wss=new WebSocketServer({server,maxPayload:4096});
const players=new Map();let nextId=1;
const num=(v,lim)=>Math.max(-lim,Math.min(lim,+v||0));
const clean=s=>String(s||'Player').replace(/[\u0000-\u001f<>]/g,'').slice(0,16)||'Player';
const send=(ws,o)=>{if(ws.readyState===1)ws.send(JSON.stringify(o))};
const bcast=(o,except)=>{const s=JSON.stringify(o);for(const p of players.values())if(p.ws!==except&&p.ws.readyState===1)p.ws.send(s)};
wss.on('connection',ws=>{
  if(players.size>=MAX){send(ws,{t:'full'});ws.close();return}
  const id=nextId++;let me=null;ws.alive=true;let lastChat=0,msgs=0;
  const rl=setInterval(()=>{msgs=0},1000);
  ws.on('pong',()=>{ws.alive=true});
  ws.on('message',raw=>{
    if(++msgs>40)return;let m;try{m=JSON.parse(raw)}catch(e){return}
    if(m.t==='join'&&!me){
      const L=m.look||{};
      me={id,ws,name:clean(m.name),look:{skin:L.skin,hair:+L.hair||0,hs:+L.hs|0,top:L.top,pants:+L.pants||0,h:num(L.h,2)||1,b:num(L.b,2)||1,acc:+L.acc|0},hue:num(m.hue,1),x:0,y:0,z:0,yaw:0,car:0,col:0};
      send(ws,{t:'welcome',id,peers:[...players.values()].map(p=>({id:p.id,name:p.name,look:p.look,hue:p.hue}))});
      players.set(id,me);bcast({t:'join',id,name:me.name,look:me.look,hue:me.hue},ws);
      console.log('join',me.name,'('+players.size+' online)');
    }else if(!me)return;
    else if(m.t==='s'){me.x=num(m.x,5000);me.y=num(m.y,500);me.z=num(m.z,5000);me.yaw=num(m.yaw,10);me.car=m.car?String(m.car).slice(0,12):0;me.col=m.col|0;me.has=true}
    else if(m.t==='chat'){const n=Date.now();if(n-lastChat<700)return;lastChat=n;const text=String(m.m||'').replace(/[\u0000-\u001f]/g,'').slice(0,120);if(text)bcast({t:'chat',id,name:me.name,m:text})}
    else if(m.t==='fx'){bcast({t:'fx',id,x:num(m.x,5000),y:num(m.y,500),z:num(m.z,5000),c:m.c|0},ws)}
  });
  ws.on('close',()=>{clearInterval(rl);if(me&&players.delete(id)){bcast({t:'leave',id});console.log('leave',me.name,'('+players.size+' online)')}});
  ws.on('error',()=>{});
});
setInterval(()=>{
  if(players.size<2)return;
  const all=[...players.values()];
  for(const p of all){
    const o=[];for(const q of all)if(q!==p&&q.has)o.push([q.id,q.x,q.y,q.z,q.yaw,q.car,q.col]);
    send(p.ws,{t:'s',p:o});
  }
},100);
setInterval(()=>{for(const p of players.values()){if(!p.ws.alive){p.ws.terminate();continue}p.ws.alive=false;try{p.ws.ping()}catch(e){}}},30000);
server.listen(PORT,()=>console.log('Phantom Frontier server on port '+PORT));
