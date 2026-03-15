
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gravity = 0.8;
let gameSpeed = 5;
let player = { x:80, y:500, w:44, h:44, vy:0, color:'#1fb6ff', characterKey: 'astronaut' };
let score = 0;
let coinCount = 0;
let obstacles = [];
let coins = [];
let running = false;
let spawnObstacleTimer = null;
let spawnCoinTimer = null;

document.getElementById('playBtn').addEventListener('click', startGame);
document.getElementById('charactersBtn').addEventListener('click', openCharacters);
document.getElementById('shopBtn').addEventListener('click', openShop);
document.addEventListener('click', ()=>{ if(running) jump(); });

function startGame(){
  reset();
  running = true;
  spawnObstacleTimer = setInterval(spawnObstacle, 1600);
  spawnCoinTimer = setInterval(spawnCoin, 1200);
  requestAnimationFrame(loop);
}

function reset(){
  score = 0; coinCount = 0; obstacles = []; coins = []; player.y = 500; player.vy = 0;
  document.getElementById('score').innerText = 'Score: 0';
  document.getElementById('coins').innerText = 'Coins: 0';
  clearInterval(spawnObstacleTimer); clearInterval(spawnCoinTimer);
}

function jump(){
  if(player.y >= 500) player.vy = -14;
}

function spawnObstacle(){ obstacles.push({ x: canvas.width + 20, y: 520, w: 48, h:48 }); }
function spawnCoin(){ coins.push({ x: canvas.width + 20, y: 470, r:10 }); }

function loop(){
  if(!running) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // update player
  player.vy += gravity; player.y += player.vy;
  if(player.y > 500){ player.y = 500; player.vy = 0; }
  // draw player
  ctx.fillStyle = player.color; ctx.fillRect(player.x, player.y, player.w, player.h);
  // move and draw obstacles
  ctx.fillStyle = '#ff6b6b';
  for(let i = obstacles.length-1; i>=0; i--){
    let o = obstacles[i]; o.x -= gameSpeed;
    ctx.fillRect(o.x, o.y, o.w, o.h);
    if(hitTest(player, o)){ return endGame(); }
    if(o.x + o.w < 0) obstacles.splice(i,1);
  }
  // coins
  ctx.fillStyle = '#ffd700';
  for(let i = coins.length-1; i>=0; i--){
    let c = coins[i]; c.x -= gameSpeed;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI*2); ctx.fill();
    if(circleRectCollision(c, player)){ coinCount++; coins.splice(i,1); }
  }
  // score
  score += 1;
  document.getElementById('score').innerText = 'Score: ' + score;
  document.getElementById('coins').innerText = 'Coins: ' + coinCount;
  // increase difficulty slightly
  if(score % 1000 === 0) gameSpeed += 0.5;
  requestAnimationFrame(loop);
}

function hitTest(a,b){ return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function circleRectCollision(circle, rect){ return circle.x > rect.x - circle.r && circle.x < rect.x + rect.w + circle.r && circle.y > rect.y - circle.r && circle.y < rect.y + rect.h + circle.r; }

function endGame(){ running = false; clearInterval(spawnObstacleTimer); clearInterval(spawnCoinTimer); alert('Game Over! Score: '+score+' Coins:'+coinCount); }

function openCharacters(){ window.open('assets/characters/characters.json','_blank'); }
function openShop(){ alert('Shop coming soon — this package includes the shop data hooks.'); }
