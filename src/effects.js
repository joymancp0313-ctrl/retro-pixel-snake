
import { Application, Graphics, Container } from "pixi.js";

let pixiApp = null;
let particleLayer = null;

// 初始化 PixiJS
export async function initPixiEffects(container) {
  if (pixiApp) return;

  pixiApp = new Application();

  await pixiApp.init({
    width: 800,
    height: 600,
    backgroundAlpha: 0,
    antialias: false,
    resolution: 1,
    autoDensity: true
  });

  // 建立透明畫布
  const canvas = pixiApp.canvas;
  canvas.classList.add("pixi-effects-canvas");
  container.appendChild(canvas);

  // 建立粒子容器
  particleLayer = new Container();
  pixiApp.stage.addChild(particleLayer);

  // 每幀更新粒子
  pixiApp.ticker.add(updatePixiEffects);
}

// 隨機整數
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 產生像素爆炸
export function burst(x, y) {
  if (!pixiApp || !particleLayer) return;

  const colors = [
    0x9BBC0F,
    0x8BAC0F,
    0x70A000,
    0xD95763,
    0xFFFFFF
  ];

  for (let i = 0; i < 18; i++) {
    const particle = new Graphics();

    const color = colors[randomInt(0, colors.length - 1)];
    const size = randomInt(3, 7);

    particle.rect(-size / 2, -size / 2, size, size);
    particle.fill(color);

    particle.x = x;
    particle.y = y;

    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 3.5;

    particle.vx = Math.cos(angle) * speed;
    particle.vy = Math.sin(angle) * speed - 1;

    particle.life = 1;
    particle.decay = 0.018 + Math.random() * 0.015;

    particleLayer.addChild(particle);
  }
}

// 更新粒子
function updatePixiEffects() {
  if (!particleLayer) return;

  for (let i = particleLayer.children.length - 1; i >= 0; i--) {
    const particle = particleLayer.children[i];

    particle.x += particle.vx;
    particle.y += particle.vy;

    particle.vy += 0.08;

    particle.life -= particle.decay;
    particle.alpha = Math.max(0, particle.life);

    if (particle.life <= 0) {
      particleLayer.removeChild(particle);
      particle.destroy();
    }
  }
}
