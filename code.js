const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const POINTS = 550;   // сколько лучей
const SPEED = 2;      // сколько лучей добавляется за кадр
const DELAY = 1000;   // задержка перед стартом, в миллисекундах

let W, H, cx, cy, scale;
let drawn = 0;
let state = 'waiting';
let startTime = 0;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  cx = W / 2;
  cy = H / 2;
  scale = Math.min(W, H) / 40;

  redrawSoFar();  // перерисовываем то, что уже было нарисовано
}
window.addEventListener('resize', resize);

// Сбрасываем всё и запускаем ожидание с задержкой DELAY
function startRun() {
  drawn = 0;
  state = 'waiting';
  startTime = performance.now() + DELAY;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);
}

// Заново рисует уже готовую часть сердца (и текст), без ожидания
function redrawSoFar() {
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < Math.floor(drawn); i++) drawRay(i);
  if (state === 'done') drawText();
}

function heartPoint(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: cx + x * scale, y: cy - y * scale };
}

function drawRay(i) {
  const t = (i / POINTS) * Math.PI * 2;
  const p = heartPoint(t);
  const hue = 340 + 15 * Math.abs(Math.sin(t));

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = `hsla(${hue}, 100%, 55%, 0.55)`;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawText() {
  ctx.globalCompositeOperation = 'source-over';
  ctx.font = '32px sans-serif';
  ctx.fillStyle = '#ff6b8a';
  ctx.textAlign = 'center';
  ctx.fillText('For the most beautiful, charming Eva', cx, cy - 15 * scale);
}

function animate() {
  if (state === 'waiting') {
    if (performance.now() >= startTime) state = 'drawing';
  } else if (state === 'drawing') {
    const from = Math.floor(drawn);
    drawn = Math.min(POINTS, drawn + SPEED);
    const to = Math.floor(drawn);

    ctx.globalCompositeOperation = 'lighter';
    for (let i = from; i < to; i++) drawRay(i);

    if (to === POINTS) {
      drawText();
      state = 'done';
    }
  }

  requestAnimationFrame(animate);
}

// Клик работает только когда всё нарисовано
canvas.addEventListener('click', () => {
  if (state !== 'done') return;
  startRun();
});

resize();
startRun();
animate();