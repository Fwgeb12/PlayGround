const c=document.getElementById('canvas'),ctx=c.getContext('2d');
const W=960,H=540,T=32;
ctx.imageSmoothingEnabled=false;
const keys={};
let mode='title',frame=0,last=0,dialog='',dialogTimer=0,shake=0,flash=0;
const player={x:480,y:300,dir:'down',speed:2.35,hp:100,maxHp:100,mp:50,maxMp:50,level:1,xp:0,coins:0,inv:0,atx:0,aty:0,atkTime:0};
const enemies=[
 {name:'MOSS MANTIS',x:750,y:380,hp:62,maxHp:62,kind:'mantis'},
 {name:'CINDER FOX',x:180,y:130,hp:75,maxHp:75,kind:'fox'},
 {name:'DUSK WYRM',x:810,y:115,hp:110,maxHp:110,kind:'wyrm'}
];
const combat={enemy:null,state:'intro',timer:0,combo:0,cool:0,hit:false,enemyAttack:0,enemyHp:0,round:0};
const blocked=[];
for(let y=0;y<H;y+=T) for(let x=0;x<W;x+=T){
 if((x<180&&y<220)||(x>760&&y<210)||(x<160&&y>410)||(x>820&&y>390)) blocked.push([x,y]);
}
function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function text(s,x,y,size=14,col='#fff',align='left'){ctx.font=`bold ${size}px "Courier New",monospace`;ctx.textAlign=align;ctx.fillStyle='#17213a';ctx.fillText(s,x+2,y+2);ctx.fillStyle=col;ctx.fillText(s,x,y)}
function pixelMan(e, battle=false){
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y));
 let bob=battle?Math.sin(frame*.12)*2:0;
 rect(-10,-15+bob,20,21,'#b77b50');rect(-13,-19+bob,26,8,'#25344e');rect(-11,-23+bob,22,7,'#25344e');
 rect(-8,-18+bob,16,5,'#b77b50');rect(-6,-12+bob,12,4,'#7f4f3a');rect(-12,-5+bob,24,22,'#4b82a1');rect(-7,-1+bob,14,13,'#65a8bd');
 rect(-15,17+bob,10,13,'#263650');rect(5,17+bob,10,13,'#263650');rect(-18,27+bob,13,5,'#17213a');rect(5,27+bob,13,5,'#17213a');
 rect(-16,4+bob,6,18,'#b77b50');rect(10,4+bob,6,18,'#b77b50');
 if(e===player&&player.atkTime>0){rect(12,-5+bob,28,5,'#f4e4bd');rect(34,-12+bob,7,17,'#f4c95d')}
 ctx.restore();
}
function enemyDraw(e,scale=1){ctx.save();ctx.translate(e.x,e.y);ctx.scale(scale,scale);let bob=Math.sin(frame*.09)*3;
 if(e.kind==='fox'){rect(-22,-8+bob,44,32,'#b85d3d');rect(-28,-22+bob,56,30,'#d97848');rect(-20,-28+bob,40,12,'#f3bc67');rect(-26,18+bob,10,18,'#b85d3d');rect(16,18+bob,10,18,'#b85d3d');rect(-12,-18+bob,5,5,'#17213a');rect(7,-18+bob,5,5,'#17213a');rect(-38,8+bob,20,10,'#f3bc67')}
 else if(e.kind==='mantis'){rect(-24,-12+bob,48,34,'#659a66');rect(-18,-30+bob,36,24,'#79b66e');rect(-23,-35+bob,8,16,'#a4cb78');rect(15,-35+bob,8,16,'#a4cb78');rect(-14,-20+bob,6,6,'#f4c95d');rect(8,-20+bob,6,6,'#17213a');rect(-27,10+bob,18,8,'#b56c55');rect(9,10+bob,18,8,'#b56c55')}
 else{rect(-30,-12+bob,60,36,'#5f557c');rect(-22,-30+bob,44,24,'#79678f');rect(-12,-40+bob,24,16,'#9a84a8');rect(-24,-3+bob,8,30,'#4c4669');rect(16,-3+bob,8,30,'#4c4669');rect(-20,-20+bob,6,6,'#f4c95d');rect(14,-20+bob,6,6,'#f4c95d')}
 ctx.restore();}
function drawWorld(){
 for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){rect(x,y,T,T,(x/T+y/T)%2?'#527d4d':'#4b7549');if((x*7+y*11)%97<8)rect(x+8,y+12,3,3,'#668d57')}
  // town
 rect(0,0,960,82,'#315c48');for(let x=0;x<960;x+=64){rect(x+4,20,58,50,'#8b6d52');rect(x,15,66,12,'#cfb276');rect(x+28,48,12,22,'#513e3a')}
 // village roof details
 for(let x=20;x<940;x+=96){rect(x,15,70,5,'#9f7b58')}
 // forest border
 for(let i=0;i<18;i++){let x=i*58+(i%3)*11,y=100+(i%4)*72;if(x<130||x>820){rect(x,y,42,34,'#285740');rect(x+8,y-15,26,20,'#34734f');rect(x+18,y-28,7,18,'#3f8558')}}
 // paths
 rect(470,82,50,458,'#a68d67');rect(0,300,960,44,'#a68d67');rect(660,300,44,240,'#a68d67');
 // pond
 rect(700,160,150,110,'#477f82');rect(710,170,130,90,'#62a29a');for(let i=0;i<5;i++)rect(730+i*22,190+(i%2)*25,18,3,'#98c7b6');
 // signs / inn
 rect(420,390,70,48,'#d18b55');rect(428,398,54,32,'#e9c48b');rect(448,430,14,28,'#6f503f');rect(438,350,6,42,'#7b5538');rect(417,345,48,18,'#c99c67');text('INN',441,360,11,'#17213a','center');
 rect(218,92,72,54,'#b5a56e');rect(224,70,60,28,'#6e7e54');rect(232,112,18,34,'#6b4b3d');text('SHOP',254,132,10,'#17213a','center');
 // npcs/enemies
 pixelMan({x:315,y:158},false);text('Eldrin',315,145,10,'#f4e4bd','center');
 for(const e of enemies) if(e.hp>0) enemyDraw(e,.8);
 pixelMan(player);
 // objective
 text(`LV ${player.level}  EXP ${player.xp}/100`,22,518,13,'#f4e4bd');text(`COINS ${player.coins}`,170,518,13,'#f4c95d');
}
function collides(x,y){if(x<12||x>948||y<88||y>518)return true;for(const r of blocked){if(r[0]<x+10&&r[0]+T>x-10&&r[1]<y+12&&r[1]+T>y-12)return true}return false}
function updateWorld(dt){
 let dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);
 if(dx||dy){let len=Math.hypot(dx,dy);dx/=len;dy/=len;if(Math.abs(dx)>Math.abs(dy))player.dir=dx>0?'right':'left';else player.dir=dy>0?'down':'up';let nx=player.x+dx*player.speed,ny=player.y+dy*player.speed;if(!collides(nx,player.y))player.x=nx;if(!collides(player.x,ny))player.y=ny}
 if(player.atkTime>0)player.atkTime--;
 for(const e of enemies){if(e.hp>0&&Math.hypot(player.x-e.x,player.y-e.y)<34){startCombat(e);break}}
 if(Math.hypot(player.x-315,player.y-158)<42&&dialogTimer<=0){dialog='ELDRIN: "The Shrine Beast waits beyond the Crystal Pond."';dialogTimer=180}
 if(Math.hypot(player.x-454,player.y-415)<42&&dialogTimer<=0){dialog='INNKEEPER: Rested! All health restored.';player.hp=player.maxHp;dialogTimer=120}
 if(dialogTimer>0)dialogTimer--;
}
function bar(x,y,w,h,pct,col){rect(x,y,w,h,'#17213a');rect(x+3,y+3,w-6,h-6,'#3b4051');rect(x+3,y+3,Math.max(0,(w-6)*pct),h-6,col)}
function drawCombat(){
 rect(0,0,W,H,'#1f3545');for(let y=0;y<H;y+=54){rect(0,y,W,54,(y/54)%2?'#263e4e':'#294858')};rect(0,390,W,150,'#6e6c52');
 for(let i=0;i<13;i++){rect(i*76+(i%2)*20,420+(i%3)*35,70,8,'#89815a')}
 // arena banner
 rect(30,28,900,55,'#17213a');rect(36,34,888,43,'#3d5262');text(combat.enemy.name,480,63,18,'#f4e4bd','center');
 pixelMan({x:280,y:330,atx:player.atx,aty:player.aty,atkTime:combat.state==='player'&&player.atkTime>0?1:0},true);
 enemyDraw(combat.enemy,1.55);
 // HUD
 rect(28,96,230,92,'#17213a');rect(34,102,218,80,'#d8ca9c');text('MIRA',48,125,16,'#17213a');bar(48,138,180,14,player.hp/player.maxHp,'#b84a4a');text(`${Math.ceil(player.hp)} / ${player.maxHp}`,48,167,12,'#17213a');
 rect(702,96,230,92,'#17213a');rect(708,102,218,80,'#d8ca9c');text(combat.enemy.name,722,125,14,'#17213a');bar(722,138,180,14,combat.enemy.hp/combat.enemy.maxHp,'#b84a4a');text(`${Math.ceil(combat.enemy.hp)} / ${combat.enemy.maxHp}`,722,167,12,'#17213a');
 // actions
 rect(28,448,904,78,'#17213a');rect(34,454,892,66,'#e8d8aa');
 if(combat.state==='player'){text('CHOOSE ACTION',55,478,14,'#17213a');drawButton(220,470,'Z  STRIKE',()=>playerStrike());drawButton(370,470,'X  FOCUS',()=>focus());drawButton(520,470,'C  BREAK',()=>breakAttack());drawButton(670,470,'D  DODGE',()=>dodge())}
 else if(combat.state==='enemy'){text(combat.enemy.name+' is attacking...',55,480,15,'#17213a')}
 else if(combat.state==='intro'){text('FIGHT!',480,330,52,'#f4c95d','center')}
 else if(combat.state==='win'){text('VICTORY!',480,330,52,'#f4c95d','center');text(combat.enemy.kind==='wyrm'?'The Crystal Frontier is safe...':'Press Z to continue',480,365,15,'#fff','center')}
 else if(combat.state==='lose'){text('DEFEATED',480,330,52,'#b84a4a','center');text('Press Z to return',480,365,15,'#fff','center')}
}
function drawButton(x,y,label,fn){rect(x,y,126,34,'#f4e4bd');rect(x+4,y+4,118,26,'#718a72');text(label,x+63,y+22,11,'#f4e4bd','center')}
function startCombat(e){mode='combat';combat.enemy=e;combat.enemy.hp=e.hp;combat.state='intro';combat.timer=120;combat.enemyHp=e.hp;combat.enemyAttack=0;combat.cool=0;player.x=280;player.y=330}
function playerStrike(){if(combat.state!=='player'||combat.cool>0)return;combat.cool=50;player.atkTime=18;let dmg=18+Math.floor(Math.random()*7)+combat.combo*2;combat.enemy.hp-=dmg;combat.combo++;shake=8;flash=4;textPopup(dmg,combat.enemy.x,combat.enemy.y-45,'#f4c95d');if(combat.enemy.hp<=0)winCombat();else enemyTurn()}
function focus(){if(combat.state!=='player'||combat.cool>0)return;combat.cool=35;player.mp=Math.min(player.maxMp,player.mp+18);player.hp=Math.min(player.maxHp,player.hp+5);textPopup('FOCUS',player.x,player.y-40,'#72b7ad');enemyTurn()}
function breakAttack(){if(combat.state!=='player'||combat.cool>0)return;if(player.mp<12)return;player.mp-=12;combat.cool=70;let dmg=28+Math.floor(Math.random()*10);combat.enemy.hp-=dmg;shake=12;textPopup(dmg,combat.enemy.x,combat.enemy.y-45,'#77d6cb');if(combat.enemy.hp<=0)winCombat();else enemyTurn()}
function dodge(){if(combat.state!=='player'||combat.cool>0)return;combat.cool=45;combat.enemyAttack=.5;textPopup('DODGE',player.x,player.y-40,'#72b7ad');enemyTurn(true)}
const pops=[];function textPopup(s,x,y,col){pops.push({s,x,y,col,t:50})}
function enemyTurn(dodged=false){combat.state='enemy';combat.timer=75;combat.enemyAttack=dodged?.5:1}
function winCombat(){combat.state='win';combat.enemy.hp=0;player.coins+=18+combat.enemy.maxHp/2;player.xp+=30+combat.enemy.maxHp/2;if(player.xp>=100){player.xp-=100;player.level++;player.maxHp+=15;player.hp=player.maxHp;player.maxMp+=5}}
function loseCombat(){combat.state='lose'}
function updateCombat(){combat.timer--;if(combat.cool>0)combat.cool--;
 if(combat.state==='intro'&&combat.timer<=0){combat.state='player';combat.timer=0}
 if(combat.state==='enemy'&&combat.timer<=0){let dmg=9+Math.floor(Math.random()*7);if(combat.enemyAttack<1)dmg=2;if(combat.enemy.kind==='wyrm')dmg+=5;player.hp-=dmg;shake=10;textPopup(dmg,player.x,player.y-45,'#e94e58');combat.enemyAttack=0;if(player.hp<=0)loseCombat();else{combat.state='player';combat.combo=0}}
 if(combat.state==='win'&&(keys.z||keys.Z)&&player.inv<=0){player.inv=20;combat.enemy.hp=0;combat.enemy.x=-100;mode='world';player.hp=Math.max(1,player.hp)}
 if(combat.state==='lose'&&(keys.z||keys.Z)&&player.inv<=0){player.inv=20;player.hp=player.maxHp;player.x=480;player.y=300;mode='world'}
 for(let i=pops.length-1;i>=0;i--){pops[i].y-=1;pops[i].t--;if(pops[i].t<=0)pops.splice(i,i+1)}
 if(player.inv>0)player.inv--;
}
function draw(){ctx.save();if(shake>0){ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.75;if(shake<.5)shake=0}if(mode==='world'||mode==='title')drawWorld();else drawCombat();ctx.restore();
 for(const p of pops){text(p.s,p.x,p.y,16,p.col,'center')}
 if(dialogTimer>0&&mode==='world'){rect(95,430,770,78,'#17213a');rect(101,436,758,66,'#f4e4bd');text(dialog,125,469,13,'#17213a')}
 if(flash>0){rect(0,0,W,H,'rgba(255,255,255,.35)');flash--}
}
function loop(t){let dt=t-last;last=t;frame++;if(mode==='world')updateWorld(dt);if(mode==='combat')updateCombat();draw();requestAnimationFrame(loop)}
window.addEventListener('keydown',e=>{keys[e.key]=true;keys[e.key.toLowerCase()]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(mode==='world'&&e.key.toLowerCase()==='z')player.atkTime=10;if(mode==='combat'){if(e.key.toLowerCase()==='z')playerStrike();if(e.key.toLowerCase()==='x')focus();if(e.key.toLowerCase()==='c')breakAttack();if(e.key.toLowerCase()==='d')dodge()}});
window.addEventListener('keyup',e=>{keys[e.key]=false;keys[e.key.toLowerCase()]=false});
document.getElementById('start').onclick=()=>{document.getElementById('title').classList.add('hidden');mode='world'};
// touch stick
const stick=document.getElementById('stick'),knob=document.getElementById('knob');let touchId=null;
function stickMove(e){let r=stick.getBoundingClientRect();let p=e.touches[0];let dx=p.clientX-(r.left+r.width/2),dy=p.clientY-(r.top+r.height/2);let m=Math.hypot(dx,dy),max=38;if(m>max){dx=dx/m*max;dy=dy/m*max}knob.style.left=(39+dx)+'px';knob.style.top=(39+dy)+'px';keys.ArrowLeft=dx<-12;keys.ArrowRight=dx>12;keys.ArrowUp=dy<-12;keys.ArrowDown=dy>12}
stick.addEventListener('touchstart',e=>{e.prevent.preventDefault();stickMove(e)},{passive:false});stick.addEventListener('touchmove',e=>{e.preventDefault();stickMove(e)},{passive:false});stick.addEventListener('touchend',()=>{knob.style.left='36px';knob.style.top='36px';for(const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])keys[k]=false});
document.getElementById('atk').ontouchstart=e=>{e.preventDefault();if(mode==='world')player.atkTime=10;else playerStrike()};document.getElementById('dash').ontouchstart=e=>{e.preventDefault();if(mode==='combat')dodge();else{player.speed=3.8;setTimeout(()=>player.speed=2.35,300)}};
requestAnimationFrame(loop);
