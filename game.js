const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const livesEl = document.querySelector('#lives');
const levelEl = document.querySelector('#level');
const overlay = document.querySelector('#overlay');
const title = document.querySelector('#overlayTitle');
const text = document.querySelector('#overlayText');
const start = document.querySelector('#startButton');
const pause = document.querySelector('#pauseButton');
const rankList = document.querySelector('#rankingList');
const colors = ['#ff6b9d', '#ffb84d', '#6cf4db', '#7b8cff', '#c77dff'];
let paddle, ball, bricks, score, lives, level, frames, running = false, paused = false, animation;
const keys = {};

function newBricks() { bricks = []; for (let row = 0; row < 5; row++) for (let col = 0; col < 9; col++) bricks.push({ x: 28 + col * 84, y: 48 + row * 32, w: 72, h: 20, alive: true, color: colors[row] }); }
function resetBall() { paddle = { x: 340, y: 520, w: 120, h: 14, vx: 0, acceleration: .65, maxSpeed: 7 }; ball = { x: 400, y: 500, r: 8, dx: 2.4, dy: -3.4 }; }
function setup() { score = 0; lives = 3; level = 1; frames = 0; newBricks(); resetBall(); updateStats(); }
function updateStats() { scoreEl.textContent = score; livesEl.textContent = '\u2665 '.repeat(lives).trim() || '0'; levelEl.textContent = level; }
function draw() { ctx.clearRect(0, 0, 800, 560); ctx.fillStyle = '#ffffff16'; for (let i = 0; i < 80; i++) ctx.fillRect(i * 97 % 800, i * 53 % 500, 2, 2); bricks.forEach(b => { if (!b.alive) return; ctx.fillStyle = b.color; ctx.shadowColor = b.color; ctx.shadowBlur = 12; ctx.fillRect(b.x, b.y, b.w, b.h); }); ctx.shadowBlur = 0; ctx.fillStyle = '#6cf4db'; ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h); ctx.beginPath(); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
function loop() { if (!running || paused) return; frames++; const direction = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); if (direction) paddle.vx += direction * paddle.acceleration; else paddle.vx *= .82; paddle.vx = Math.max(-paddle.maxSpeed, Math.min(paddle.maxSpeed, paddle.vx)); paddle.x = Math.max(0, Math.min(800 - paddle.w, paddle.x + paddle.vx)); if (paddle.x === 0 || paddle.x === 800 - paddle.w) paddle.vx = 0; if (frames % 480 === 0 && Math.hypot(ball.dx, ball.dy) < 9) { ball.dx *= 1.035; ball.dy *= 1.035; } ball.x += ball.dx; ball.y += ball.dy; if (ball.x < ball.r || ball.x > 800 - ball.r) ball.dx *= -1; if (ball.y < ball.r) ball.dy *= -1; if (ball.y + ball.r > paddle.y && ball.y - ball.r < paddle.y + paddle.h && ball.x > paddle.x && ball.x < paddle.x + paddle.w && ball.dy > 0) { ball.dy = -Math.abs(ball.dy); ball.dx += (ball.x - (paddle.x + paddle.w / 2)) / 70; } bricks.forEach(b => { if (b.alive && ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) { b.alive = false; ball.dy *= -1; score += 10; updateStats(); } }); if (ball.y > 570) { lives--; updateStats(); if (!lives) return end(); resetBall(); } if (bricks.every(b => !b.alive)) { level++; newBricks(); resetBall(); updateStats(); } draw(); animation = requestAnimationFrame(loop); }
function end() { running = false; overlay.classList.remove('hidden'); title.textContent = '\uAC8C\uC784 \uC885\uB8CC'; text.textContent = `\uCD5C\uC885 \uC810\uC218: ${score}`; start.textContent = '\uB2E4\uC2DC \uD558\uAE30'; saveScore(); }
function saveScore() { const ranks = JSON.parse(localStorage.getItem('brickRanks') || '[]'); ranks.push(score); ranks.sort((a, b) => b - a); localStorage.setItem('brickRanks', JSON.stringify(ranks.slice(0, 5))); showRanks(); }
function showRanks() { const ranks = JSON.parse(localStorage.getItem('brickRanks') || '[]'); rankList.innerHTML = ranks.length ? ranks.map(n => `<li>${n}\uC810</li>`).join('') : '<li>\uC544\uC9C1 \uAE30\uB85D\uC774 \uC5C6\uC5B4\uC694</li>'; }
start.onclick = () => { cancelAnimationFrame(animation); setup(); overlay.classList.add('hidden'); running = true; paused = false; pause.textContent = '\uC77C\uC2DC\uC815\uC9C0'; draw(); loop(); };
pause.onclick = () => { if (!running) return; paused = !paused; pause.textContent = paused ? '\uACC4\uC18D\uD558\uAE30' : '\uC77C\uC2DC\uC815\uC9C0'; if (!paused) loop(); };
window.addEventListener('keydown', event => keys[event.key] = true);
window.addEventListener('keyup', event => keys[event.key] = false);
canvas.addEventListener('mousemove', event => { const rect = canvas.getBoundingClientRect(); paddle.x = Math.max(0, Math.min(800 - paddle.w, (event.clientX - rect.left) * 800 / rect.width - paddle.w / 2)); paddle.vx = 0; });
setup(); draw(); showRanks();
