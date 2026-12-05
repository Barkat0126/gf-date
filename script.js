// Application State
const state = {
  herName: '',
  date: '',
  time: '19:00',
  place: '',
  activity: '',
  noAttempts: 0,
};

const playfulNoTexts = [
  'NO 🙈',
  'NO (Are you sure? 🥺)',
  'NO (Think again! 💕)',
  'NO (Nice try 😜)',
  'NO (Catch me! 🏃‍♀️)',
  'NO (Not happening 😘)',
  'NO (Click YES instead! ❤️)',
];

// DOM Elements
const screens = document.querySelectorAll('.screen');
const dots = document.querySelectorAll('.dot');
const progressBar = document.getElementById('progressBar');

const herNameInput = document.getElementById('herNameInput');
const nameError = document.getElementById('nameError');
const datePicker = document.getElementById('datePicker');
const timePicker = document.getElementById('timePicker');
const meetingPlaceInput = document.getElementById('meetingPlaceInput');
const planError = document.getElementById('planError');

const activityChips = document.querySelectorAll('.activity-chip');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');

// Set minimum date to today
const todayStr = new Date().toISOString().split('T')[0];
datePicker.min = todayStr;
datePicker.value = todayStr;

// Screen Navigation
function showScreen(screenNumber) {
  screens.forEach((s) => s.classList.remove('active'));
  document.getElementById(`screen${screenNumber}`).classList.add('active');

  if (screenNumber === 5) {
    progressBar.style.display = 'none';
  } else {
    progressBar.style.display = 'flex';
    dots.forEach((dot, idx) => {
      const step = idx + 1;
      dot.classList.remove('active', 'done');
      if (step === screenNumber) dot.classList.add('active');
      else if (step < screenNumber) dot.classList.add('done');
    });
  }
}

// Scroll input into view when mobile keyboard opens
document.querySelectorAll('input').forEach((input) => {
  input.addEventListener('focus', () => {
    setTimeout(() => {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  });
});

// Screen 1 -> Screen 2
document.getElementById('startBtn').addEventListener('click', () => {
  showScreen(2);
  setTimeout(() => herNameInput.focus(), 200);
});

// Screen 2 -> Screen 3
document.getElementById('toScreen3Btn').addEventListener('click', () => {
  const name = herNameInput.value.trim();
  if (!name) {
    nameError.classList.add('show');
    herNameInput.focus();
    return;
  }
  nameError.classList.remove('show');
  state.herName = name;
  document.getElementById('planName').textContent = state.herName;
  showScreen(3);
});

herNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('toScreen3Btn').click();
});

// Screen 3: Activity Selection
activityChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    activityChips.forEach((c) => c.classList.remove('selected'));
    chip.classList.add('selected');
    state.activity = chip.dataset.activity;
    planError.classList.remove('show');
  });
});

// Screen 3 -> Screen 4
document.getElementById('toScreen4Btn').addEventListener('click', () => {
  const dateVal = datePicker.value;
  const timeVal = timePicker.value;
  const placeVal = meetingPlaceInput.value.trim();

  if (!dateVal || !timeVal || !placeVal || !state.activity) {
    planError.classList.add('show');
    return;
  }

  planError.classList.remove('show');
  state.date = dateVal;
  state.time = timeVal;
  state.place = placeVal;

  document.getElementById('proposalName').textContent = state.herName;
  showScreen(4);
});

// Format Date & Time
function formatDate(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(timeStr) {
  const [h, m] = timeStr.split(':');
  const d = new Date();
  d.setHours(Number(h), Number(m));
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

// Special NO Button Behaviour (Escapes on hover, touch, pointer, and click)
function escapeNoButton(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }

  // Move to body so position: fixed is always relative to the viewport (not transformed .screen)
  if (noBtn.parentElement !== document.body) {
    document.body.appendChild(noBtn);
  }

  noBtn.classList.add('escaping');
  state.noAttempts += 1;
  noBtn.textContent = playfulNoTexts[state.noAttempts % playfulNoTexts.length];

  const padding = 16;
  const btnWidth = noBtn.offsetWidth;
  const btnHeight = noBtn.offsetHeight;
  const maxX = Math.max(padding, window.innerWidth - btnWidth - padding);
  const maxY = Math.max(padding, window.innerHeight - btnHeight - padding);

  const yesRect = yesBtn.getBoundingClientRect();
  const currentRect = noBtn.getBoundingClientRect();
  const yesBuffer = 18;

  let nextX = padding;
  let nextY = padding;

  for (let attempt = 0; attempt < 30; attempt++) {
    nextX = Math.floor(Math.random() * (maxX - padding + 1)) + padding;
    nextY = Math.floor(Math.random() * (maxY - padding + 1)) + padding;

    const overlapsYes =
      nextX < yesRect.right + yesBuffer &&
      nextX + btnWidth > yesRect.left - yesBuffer &&
      nextY < yesRect.bottom + yesBuffer &&
      nextY + btnHeight > yesRect.top - yesBuffer;

    const tooCloseToCurrent =
      Math.abs(nextX - currentRect.left) < 50 && Math.abs(nextY - currentRect.top) < 50;

    if (!overlapsYes && !tooCloseToCurrent) {
      break;
    }
  }

  noBtn.style.left = `${nextX}px`;
  noBtn.style.top = `${nextY}px`;
}

noBtn.addEventListener('mouseenter', escapeNoButton);
noBtn.addEventListener('touchstart', escapeNoButton, { passive: false });
noBtn.addEventListener('pointerdown', escapeNoButton);
noBtn.addEventListener('click', escapeNoButton);

// YES Button Celebration
yesBtn.addEventListener('click', () => {
  noBtn.style.display = 'none';
  yesBtn.style.display = 'none';

  document.getElementById('celebrateName').textContent = state.herName;
  document.getElementById('finalDate').textContent = formatDate(state.date);
  document.getElementById('finalTime').textContent = formatTime(state.time);
  document.getElementById('finalPlace').textContent = state.place;
  document.getElementById('finalActivity').textContent = state.activity;

  showScreen(5);
  launchHeartConfetti();
});

// Floating Hearts, Balloons & Continuous Diwali Fireworks Canvas
const canvas = document.getElementById('heartsCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let balloons = [];
let celebrationActive = false;
let fireworkInterval = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createFloatingHeart(isBurst = false) {
  const colors = ['#ff3b7f', '#ff6b9d', '#e11d48', '#ff8fab', '#ffffff'];
  return {
    type: 'heart',
    x: isBurst ? window.innerWidth / 2 : Math.random() * canvas.width,
    y: isBurst ? window.innerHeight / 2 : canvas.height + 20,
    size: isBurst ? Math.random() * 8 + 6 : Math.random() * 6 + 4,
    speedX: isBurst ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 0.6,
    speedY: isBurst ? (Math.random() - 0.5) * 12 - 2 : -(Math.random() * 1.1 + 0.5),
    alpha: isBurst ? 1 : Math.random() * 0.45 + 0.2,
    color: colors[Math.floor(Math.random() * colors.length)],
    isBurst,
  };
}

function createFireworkBurst() {
  const cx = Math.random() * (canvas.width * 0.8) + canvas.width * 0.1;
  const cy = Math.random() * (canvas.height * 0.55) + canvas.height * 0.1;
  const colors = ['#ff3b7f', '#ffd166', '#06d6a0', '#ff8fab', '#ffffff', '#ffbe0b', '#fb5607'];
  const burstColor = colors[Math.floor(Math.random() * colors.length)];
  const count = 36;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 5.5 + 2.5;
    particles.push({
      type: 'spark',
      x: cx,
      y: cy,
      size: Math.random() * 3.5 + 2,
      speedX: Math.cos(angle) * speed,
      speedY: Math.sin(angle) * speed,
      alpha: 1,
      color: Math.random() > 0.3 ? burstColor : '#ffffff',
      isBurst: true,
    });
  }
}

function createBalloon() {
  const colors = ['#ff3b7f', '#ff6b9d', '#ffd166', '#ff8fab', '#e11d48', '#a855f7'];
  return {
    x: Math.random() * canvas.width,
    y: canvas.height + 60,
    radiusX: Math.random() * 10 + 16,
    radiusY: Math.random() * 12 + 20,
    speedY: -(Math.random() * 1.6 + 1.2),
    swayOffset: Math.random() * Math.PI * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
  };
}

for (let i = 0; i < 24; i++) {
  const h = createFloatingHeart(false);
  h.y = Math.random() * canvas.height;
  particles.push(h);
}

function launchHeartConfetti() {
  celebrationActive = true;
  canvas.classList.add('celebrating');

  // Initial heart confetti burst
  for (let i = 0; i < 60; i++) {
    particles.push(createFloatingHeart(true));
  }

  // Initial Diwali fireworks + balloons
  createFireworkBurst();
  setTimeout(createFireworkBurst, 300);
  for (let i = 0; i < 10; i++) {
    const b = createBalloon();
    b.y = canvas.height + Math.random() * 250;
    balloons.push(b);
  }

  // Keep fireworks & balloons going continuously
  if (!fireworkInterval) {
    fireworkInterval = setInterval(() => {
      if (!celebrationActive) return;
      createFireworkBurst();
      if (balloons.length < 18) {
        balloons.push(createBalloon());
      }
    }, 750);
  }
}

function drawHeart(x, y, size, color, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  const topCurve = size * 0.3;
  ctx.moveTo(x, y + topCurve);
  ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurve);
  ctx.bezierCurveTo(x - size / 2, y + (size + topCurve) / 2, x, y + (size + topCurve) / 1.2, x, y + size);
  ctx.bezierCurveTo(x, y + (size + topCurve) / 1.2, x + size / 2, y + (size + topCurve) / 2, x + size / 2, y + topCurve);
  ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurve);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBalloon(b, time) {
  const swayX = b.x + Math.sin(time * 0.002 + b.swayOffset) * 14;
  ctx.save();
  // String
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(swayX, b.y + b.radiusY);
  ctx.quadraticCurveTo(swayX - 6, b.y + b.radiusY + 18, swayX + 2, b.y + b.radiusY + 34);
  ctx.stroke();

  // Balloon body
  ctx.fillStyle = b.color;
  ctx.beginPath();
  ctx.ellipse(swayX, b.y, b.radiusX, b.radiusY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Highlight shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(swayX - b.radiusX * 0.35, b.y - b.radiusY * 0.35, b.radiusX * 0.22, b.radiusY * 0.3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function animate(time = 0) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw & update balloons
  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i];
    b.y += b.speedY;
    drawBalloon(b, time);
    if (b.y < -80) {
      balloons[i] = createBalloon();
    }
  }

  // Draw & update hearts & firework sparks
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.speedX;
    p.y += p.speedY;

    if (p.isBurst) {
      p.speedY += p.type === 'spark' ? 0.08 : 0.14;
      p.speedX *= 0.985;
      p.alpha -= p.type === 'spark' ? 0.016 : 0.009;
    }

    if (p.type === 'spark') {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      drawHeart(p.x, p.y, p.size * 2, p.color, p.alpha);
    }

    if (p.isBurst && p.alpha <= 0) {
      particles.splice(i, 1);
    } else if (!p.isBurst && p.y < -30) {
      particles[i] = createFloatingHeart(false);
    }
  }

  requestAnimationFrame(animate);
}

animate();
