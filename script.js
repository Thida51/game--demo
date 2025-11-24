const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');
const speedEl = document.getElementById('speed');
const speedRange = document.getElementById('speedRange');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const gridSizeSelect = document.getElementById('gridSize');
const mobileControls = document.getElementById('mobileControls');

let grid = 20;
let cellSize = canvas.width / grid;
let snake = [];
let dir = {x:1,y:0};
let nextDir = {...dir};
let food = null;
let score = 0;
let running = false;
let paused = false;
let tickInterval = 120;
let timer = null;
let audioEnabled = true;

function reset() {
  grid = parseInt(gridSizeSelect.value,10);
  cellSize = Math.floor(canvas.width / grid);
  snake = [{x:Math.floor(grid/2),y:Math.floor(grid/2)}];
  dir = {x:1,y:0}; nextDir = {...dir};
  score = 0;
  spawnFood();
  updateHud('พร้อม');
  scoreEl.textContent = score;
  speedEl.textContent = speedRange.value;
  tickInterval = Math.max(30, 200 - (speedRange.value-1)*15);
}

function spawnFood(){
  while(true){
    const f = {x:Math.floor(Math.random()*grid), y:Math.floor(Math.random()*grid)};
    if(!snake.some(s=>s.x===f.x && s.y===f.y)){ food = f; break; }
  }
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  if(food){
    drawRect(food.x,food.y, '#ff4d6d');
    drawRect(food.x, food.y, null, 0.2);
  }

  for(let i=snake.length-1;i>=0;i--){
    const s = snake[i];
    if(i===snake.length-1) drawRect(s.x,s.y,'#34d399');
    else drawRect(s.x,s.y,'#065f46');
  }
}

function drawRect(cx,cy,color,alpha=1){
  const x = cx*cellSize;
  const y = cy*cellSize;
  ctx.globalAlpha = alpha;
  if(color){
    ctx.fillStyle = color;
    ctx.fillRect(x+1,y+1,cellSize-2,cellSize-2);
  } else {
    ctx.fillStyle = '#ffffff'; 
    ctx.globalAlpha = 0.2;
    ctx.fillRect(x+1,y+1,cellSize-2,cellSize-2);
  }
  ctx.globalAlpha = 1;
}

function step(){
  if(paused) return;
  dir = nextDir;
  const head = {...snake[snake.length-1]};
  head.x += dir.x; head.y += dir.y;

  if(head.x < 0 || head.x >= grid || head.y < 0 || head.y >= grid){
    return gameOver();
  }

  if(snake.some(s=>s.x===head.x && s.y===head.y)) return gameOver();

  snake.push(head);

  if(food && head.x===food.x && head.y===food.y){
    score += 1;
    scoreEl.textContent = score;
    playBeep();
    spawnFood();
  } else {
    snake.shift();
  }
  draw();
}

function gameLoop(){
  if(timer) clearInterval(timer);
  timer = setInterval(step, tickInterval);
}

function playBeep(){
  if(!audioEnabled) return;
  try{
    const o = new (window.AudioContext || window.webkitAudioContext)();
    const t = o.createOscillator();
    const g = o.createGain();
    t.type = 'sine'; t.frequency.value = 600;
    g.gain.value = 0.02;
    t.connect(g); g.connect(o.destination);
    t.start(); t.stop(o.currentTime + 0.06);
  }catch(e){ }
}

function gameOver(){
  running = false;
  clearInterval(timer);
  updateHud('จบเกม');
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over — คะแนน: ' + score, canvas.width/2, canvas.height/2);
}

function updateHud(text){ statusEl.textContent = text; }

window.addEventListener('keydown', e => {
  const key = e.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)) e.preventDefault();
  if(key === 'ArrowUp' && dir.y!==1) nextDir = {x:0,y:-1};
  if(key === 'ArrowDown' && dir.y!==-1) nextDir = {x:0,y:1};
  if(key === 'ArrowLeft' && dir.x!==1) nextDir = {x:-1,y:0};
  if(key === 'ArrowRight' && dir.x!==-1) nextDir = {x:1,y:0};
  if(key === ' '){ togglePause(); }
});

mobileControls.addEventListener('click', e => {
  const d = e.target.dataset.dir;
  if(!d) return;
  const map = {Up:{x:0,y:-1},Down:{x:0,y:1},Left:{x:-1,y:0},Right:{x:1,y:0}};
  const nd = map[d];
  if(nd.x === -dir.x && nd.y === -dir.y) return;
  nextDir = nd;
});

startBtn.addEventListener('click', ()=>{
  reset();
  running = true; paused = false;
  updateHud('กำลังเล่น');
  draw();
  tickInterval = Math.max(30, 200 - (speedRange.value-1)*15);
  gameLoop();
});

pauseBtn.addEventListener('click', ()=>{ togglePause(); });

function togglePause(){
  if(!running) return;
  paused = !paused;
  updateHud(paused? 'หยุดชั่วคราว' : 'กำลังเล่น');
}

document.getElementById('muteBtn').addEventListener('click', e => {
  audioEnabled = !audioEnabled;
  e.target.textContent = audioEnabled? 'ปิดเสียง' : 'เปิดเสียง';
});

speedRange.addEventListener('input', e => {
  speedEl.textContent = e.target.value;
  tickInterval = Math.max(30, 200 - (e.target.value-1)*15);
  if(running && !paused) gameLoop();
});

gridSizeSelect.addEventListener('change', ()=>{
  if(running) startBtn.click();
});

reset();
draw();
