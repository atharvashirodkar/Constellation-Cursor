const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

const stars = [];
const maxStars = 200;
let freeze = false;
let mouse = { x: null, y: null };
let hueShift = 0;

class Star {
  constructor(x, y, vx, vy, radius, opacity) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.opacity = opacity;
    this.baseX = x;
    this.baseY = y;

    this.twinkleSpeed = Math.random() * 0.02 + 0.01;
    this.twinkleDirection = 1;

    this.colorHue = Math.random() * 360;
    this.glow = Math.random() * 1.2 + 0.5;
  }

  draw() {
    ctx.beginPath();
    ctx.shadowBlur = this.glow * 12;
    ctx.shadowColor = `hsl(${this.colorHue}, 100%, 70%)`;
    ctx.fillStyle = `hsla(${this.colorHue}, 100%, 90%, ${this.opacity})`;
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  update() {
    if (freeze) return;

    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;

    // Twinkle
    this.opacity += this.twinkleSpeed * this.twinkleDirection;
    if (this.opacity > 1 || this.opacity < 0.3) this.twinkleDirection *= -1;

    // Hue drift for color play
    this.colorHue += 0.5;
    if (this.colorHue > 360) this.colorHue = 0;

    // Mouse interaction
    if (mouse.x && mouse.y) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 40000) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / 200) * 0.3;
        this.x -= dx * force * 0.05;
        this.y -= dy * force * 0.05;
      }
    }
  }
}

function spawnStar(x, y) {
  if (stars.length >= maxStars) stars.shift();
  const vx = (Math.random() - 0.5) * 0.8;
  const vy = (Math.random() - 0.5) * 0.8;
  const radius = Math.random() * 2 + 1;
  const opacity = Math.random() * 0.6 + 0.4;
  stars.push(new Star(x, y, vx, vy, radius, opacity));
}

function drawConnections() {
  for (let i = 0; i < stars.length; i++) {
    for (let j = i + 1; j < stars.length; j++) {
      const dx = stars[i].x - stars[j].x;
      const dy = stars[i].y - stars[j].y;
      const distSq = dx * dx + dy * dy;

      if (distSq < 14400) {
        const dist = Math.sqrt(distSq);
        const alpha = 1 - dist / 120;
        const hue = (hueShift + i * 5) % 360;
        ctx.beginPath();
        ctx.moveTo(stars[i].x, stars[i].y);
        ctx.lineTo(stars[j].x, stars[j].y);
        ctx.strokeStyle = `hsla(${hue}, 100%, 70%, ${alpha * 0.5})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animate() {
  // Background breathing gradient
  hueShift += 0.5;
  const bgGradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    width
  );
  bgGradient.addColorStop(0, `hsl(${(hueShift + 40) % 360}, 50%, 5%)`);
  bgGradient.addColorStop(1, "hsl(230, 80%, 2%)");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  for (let star of stars) {
    star.update();
    star.draw();
  }

  drawConnections();
  requestAnimationFrame(animate);
}

// ✨ User interactions
document.addEventListener("mousemove", (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  spawnStar(e.clientX, e.clientY);
});

canvas.addEventListener("mouseleave", () => {
  mouse.x = null;
  mouse.y = null;
});

// Click burst
canvas.addEventListener("click", (e) => {
  for (let star of stars) {
    const dx = e.clientX - star.x;
    const dy = e.clientY - star.y;
    const distSq = dx * dx + dy * dy;
    if (distSq < 60000) {
      star.vx -= dx * 0.03;
      star.vy -= dy * 0.03;
    }
  }
  // create a local burst of stars
  for (let i = 0; i < 10; i++) {
    spawnStar(e.clientX + Math.random() * 50 - 25, e.clientY + Math.random() * 50 - 25);
  }
});

canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  const touch = e.touches[0];
  spawnStar(touch.clientX, touch.clientY);
  mouse.x = touch.clientX;
  mouse.y = touch.clientY;
});

document.getElementById("toggle").addEventListener("click", (e) => {
  freeze = !freeze;
  e.target.textContent = freeze ? "Unfreeze" : "Freeze";
});

document.getElementById("clear").addEventListener("click", () => {
  stars.length = 0;
});

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

// Idle drifting stars
setInterval(() => {
  if (!freeze && Math.random() < 0.7) {
    spawnStar(Math.random() * width, Math.random() * height);
  }
}, 200);

animate();
