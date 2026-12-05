/**
 * High-Performance Sprite-Cached 3D Butterfly & Luminous Dust Engine.
 * Pre-renders anatomically detailed iridescent wings & dust sprites once at startup
 * so runtime animation uses fast GPU drawImage blits (60fps, zero knock lag).
 */
(function (global) {
  'use strict';

  const PALETTES = [
    {
      wingTop: '#fffdf7',
      wingMid: '#f6e7c8',
      wingEdge: '#c59748',
      vein: 'rgba(130, 88, 28, 0.36)',
      spot: 'rgba(255, 250, 232, 0.92)',
      body: '#4a321a',
    },
    {
      wingTop: '#ffecc2',
      wingMid: '#e8b964',
      wingEdge: '#8b5e1a',
      vein: 'rgba(92, 56, 12, 0.42)',
      spot: 'rgba(255, 245, 210, 0.9)',
      body: '#3b240c',
    },
    {
      wingTop: '#fff7f5',
      wingMid: '#f5d2cb',
      wingEdge: '#b8766d',
      vein: 'rgba(138, 72, 66, 0.3)',
      spot: 'rgba(255, 252, 249, 0.9)',
      body: '#4d2b29',
    },
    {
      wingTop: '#ffffff',
      wingMid: '#e8eef8',
      wingEdge: '#9ba8c4',
      vein: 'rgba(85, 96, 126, 0.28)',
      spot: 'rgba(255, 255, 255, 0.95)',
      body: '#353c4d',
    },
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  /**
   * Builds reusable offscreen right-wing + shadow-wing + dust sprites once.
   */
  function createSprites() {
    const wingSprites = PALETTES.map((p) => {
      const s = 64; // Base logical unit (drawn at 2x resolution: 140x160)
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 180;
      const g = c.getContext('2d');
      g.translate(10, 85); // Origin at butterfly thorax spine

      // Forewing
      const foreGrad = g.createRadialGradient(s * 0.2, -s * 0.3, s * 0.05, s * 0.45, -s * 0.2, s * 1.1);
      foreGrad.addColorStop(0, p.wingTop);
      foreGrad.addColorStop(0.62, p.wingMid);
      foreGrad.addColorStop(1, p.wingEdge);
      g.fillStyle = foreGrad;
      g.beginPath();
      g.moveTo(0, -s * 0.1);
      g.bezierCurveTo(s * 0.38, -s * 0.92, s * 1.05, -s * 0.85, s * 1.02, -s * 0.22);
      g.bezierCurveTo(s * 0.98, s * 0.14, s * 0.56, s * 0.24, 0, s * 0.08);
      g.closePath();
      g.fill();

      // Forewing veins
      g.strokeStyle = p.vein;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(s * 0.04, -s * 0.06);
      g.quadraticCurveTo(s * 0.52, -s * 0.55, s * 0.9, -s * 0.42);
      g.moveTo(s * 0.06, -s * 0.02);
      g.quadraticCurveTo(s * 0.48, -s * 0.22, s * 0.94, -s * 0.16);
      g.moveTo(s * 0.06, s * 0.03);
      g.quadraticCurveTo(s * 0.42, s * 0.06, s * 0.78, s * 0.08);
      g.stroke();

      // Wingtip spots
      g.fillStyle = p.spot;
      [
        [0.78, -0.45, 0.055],
        [0.86, -0.3, 0.045],
        [0.84, -0.13, 0.038],
      ].forEach(([sx, sy, sr]) => {
        g.beginPath();
        g.arc(s * sx, s * sy, s * sr, 0, Math.PI * 2);
        g.fill();
      });

      // Hindwing
      const hindGrad = g.createRadialGradient(s * 0.15, s * 0.25, s * 0.05, s * 0.35, s * 0.45, s * 0.82);
      hindGrad.addColorStop(0, p.wingTop);
      hindGrad.addColorStop(0.68, p.wingMid);
      hindGrad.addColorStop(1, p.wingEdge);
      g.fillStyle = hindGrad;
      g.beginPath();
      g.moveTo(0, s * 0.04);
      g.bezierCurveTo(s * 0.56, s * 0.1, s * 0.84, s * 0.45, s * 0.62, s * 0.78);
      g.bezierCurveTo(s * 0.46, s * 0.94, s * 0.24, s * 0.84, s * 0.16, s * 0.65);
      g.bezierCurveTo(s * 0.06, s * 0.48, 0, s * 0.25, 0, s * 0.04);
      g.closePath();
      g.fill();

      g.strokeStyle = p.vein;
      g.beginPath();
      g.moveTo(s * 0.03, s * 0.1);
      g.quadraticCurveTo(s * 0.34, s * 0.42, s * 0.52, s * 0.68);
      g.moveTo(s * 0.02, s * 0.14);
      g.quadraticCurveTo(s * 0.22, s * 0.46, s * 0.3, s * 0.72);
      g.stroke();

      return c;
    });

    // Cached shadow half-wing sprite
    const shadowSprite = document.createElement('canvas');
    shadowSprite.width = 160;
    shadowSprite.height = 180;
    const sg = shadowSprite.getContext('2d');
    const s = 64;
    sg.translate(10, 85);
    sg.fillStyle = 'rgba(42, 26, 10, 0.08)';
    sg.beginPath();
    sg.moveTo(0, -s * 0.1);
    sg.bezierCurveTo(s * 0.38, -s * 0.92, s * 1.05, -s * 0.85, s * 1.02, -s * 0.22);
    sg.bezierCurveTo(s * 0.95, s * 0.3, s * 0.65, s * 0.85, s * 0.16, s * 0.65);
    sg.closePath();
    sg.fill();

    // Cached glowing golden dust mote sprite
    const dustSprite = document.createElement('canvas');
    dustSprite.width = 32;
    dustSprite.height = 32;
    const dg = dustSprite.getContext('2d');
    const grad = dg.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255, 246, 212, 1)');
    grad.addColorStop(0.42, 'rgba(236, 194, 110, 0.42)');
    grad.addColorStop(1, 'rgba(236, 194, 110, 0)');
    dg.fillStyle = grad;
    dg.fillRect(0, 0, 32, 32);

    return { wingSprites, shadowSprite, dustSprite };
  }

  class Butterfly {
    constructor(width, height, opts = {}) {
      this.w = width;
      this.h = height;
      this.reset(opts);
    }

    reset(opts = {}) {
      this.paletteIdx =
        opts.paletteIdx !== undefined
          ? opts.paletteIdx
          : Math.floor(Math.random() * PALETTES.length);
      this.palette = PALETTES[this.paletteIdx];

      this.x = opts.x !== undefined ? opts.x : rand(0.05 * this.w, 0.95 * this.w);
      this.y = opts.y !== undefined ? opts.y : rand(0.08 * this.h, 0.92 * this.h);

      const angle = opts.angle !== undefined ? opts.angle : rand(0, Math.PI * 2);
      const speed = opts.speed !== undefined ? opts.speed : rand(0.45, 1.35);
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;

      this.size = opts.size !== undefined ? opts.size : rand(15, 27);
      this.altitude = opts.altitude !== undefined ? opts.altitude : rand(14, 36);
      this.wingPhase = rand(0, Math.PI * 2);
      this.flapSpeed = rand(0.14, 0.23);
      this.turnNoise = rand(0, 100);
      this.turnRate = rand(0.008, 0.018);

      this.glideTimer = 0;
      this.nextGlide = rand(110, 260);
      this.opacity = opts.opacity !== undefined ? opts.opacity : 0;
      this.targetOpacity = opts.targetOpacity !== undefined ? opts.targetOpacity : rand(0.78, 0.94);
      this.life = 0;
      this.maxLife = opts.transient ? rand(160, 270) : Infinity;
      this.transient = Boolean(opts.transient);
      this.heading = angle;
    }

    update(dt, width, height, pointer, readingMode) {
      this.w = width;
      this.h = height;
      this.life += dt;

      const centerDistX = Math.abs(this.x - width * 0.5) / Math.max(1, width * 0.5);
      const readingFade = readingMode && centerDistX < 0.58 ? 0.42 + centerDistX * 0.8 : 1.0;

      if (this.transient && this.life > this.maxLife - 60) {
        this.targetOpacity = 0;
      }
      this.opacity += (this.targetOpacity * readingFade - this.opacity) * 0.05 * dt;

      this.turnNoise += this.turnRate * dt;
      const steer = Math.sin(this.turnNoise) * 0.045 + Math.cos(this.turnNoise * 0.43) * 0.025;
      const currentSpeed = Math.hypot(this.vx, this.vy) || 0.8;
      let desiredAngle = Math.atan2(this.vy, this.vx) + steer * dt;

      if (pointer && pointer.active) {
        const dx = pointer.x - this.x;
        const dy = pointer.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 12) {
          const away = Math.atan2(-dy, -dx);
          desiredAngle += Math.sin(away - desiredAngle) * 0.08 * dt;
          this.flapSpeed = Math.min(0.28, this.flapSpeed + 0.004);
        } else {
          this.flapSpeed += (0.175 - this.flapSpeed) * 0.02;
        }
      }

      const margin = 64;
      if (this.x < margin) desiredAngle += Math.sin(0 - desiredAngle) * 0.09 * dt;
      if (this.x > width - margin) desiredAngle += Math.sin(Math.PI - desiredAngle) * 0.09 * dt;
      if (this.y < margin) desiredAngle += Math.sin(Math.PI * 0.5 - desiredAngle) * 0.09 * dt;
      if (this.y > height - margin) desiredAngle += Math.sin(-Math.PI * 0.5 - desiredAngle) * 0.09 * dt;

      const targetSpeed = this.glideTimer > 0 ? Math.max(0.75, currentSpeed * 0.992) : 0.95;
      const blendedSpeed = currentSpeed + (targetSpeed - currentSpeed) * 0.03 * dt;

      this.vx = Math.cos(desiredAngle) * blendedSpeed;
      this.vy = Math.sin(desiredAngle) * blendedSpeed;

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      const moveHeading = Math.atan2(this.vy, this.vx) + Math.PI / 2;
      let diff = moveHeading - this.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.heading += diff * 0.14 * dt;

      if (this.glideTimer > 0) {
        this.glideTimer -= dt;
        this.wingPhase += (0.35 - Math.sin(this.wingPhase)) * 0.08 * dt;
      } else {
        this.wingPhase += this.flapSpeed * dt;
        this.nextGlide -= dt;
        if (this.nextGlide <= 0) {
          this.glideTimer = rand(28, 65);
          this.nextGlide = rand(120, 280);
        }
      }

      return !(this.transient && this.life >= this.maxLife);
    }

    draw(ctx, sprites) {
      if (this.opacity <= 0.01) return;

      const flap = Math.sin(this.wingPhase);
      const wingScaleX = 0.30 + 0.70 * Math.abs(Math.cos(this.wingPhase * 0.5 + 0.35));
      const bodyBob = -flap * 1.5;
      const scale = this.size / 64;
      const wingImg = sprites.wingSprites[this.paletteIdx];
      const shadowImg = sprites.shadowSprite;

      ctx.save();
      ctx.globalAlpha = this.opacity;

      // 1. Cast airy altitude shadow on desktop (skipped on mobile for 60fps performance)
      if (this.w >= 760) {
        ctx.save();
        ctx.translate(this.x + this.altitude * 0.42, this.y + this.altitude * 0.58);
        ctx.rotate(this.heading);
        ctx.scale(scale * wingScaleX * 0.9, scale * 0.9);
        ctx.drawImage(shadowImg, -10, -85);
        ctx.scale(-1, 1);
        ctx.drawImage(shadowImg, -10, -85);
        ctx.restore();
      }

      // 2. Main Butterfly Wings & Body
      ctx.translate(this.x, this.y + bodyBob);
      ctx.rotate(this.heading);

      // Right wing
      ctx.save();
      ctx.scale(scale * wingScaleX * (1 - flap * 0.04), scale);
      ctx.drawImage(wingImg, -10, -85);
      ctx.restore();

      // Left wing (mirrored)
      ctx.save();
      ctx.scale(-scale * wingScaleX * (1 + flap * 0.04), scale);
      ctx.drawImage(wingImg, -10, -85);
      ctx.restore();

      // Thorax, abdomen & delicate antennae
      const s = this.size;
      ctx.fillStyle = this.palette.body;
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.04, s * 0.055, s * 0.17, 0, 0, Math.PI * 2);
      ctx.ellipse(0, s * 0.24, s * 0.042, s * 0.22, 0, 0, Math.PI * 2);
      ctx.arc(0, -s * 0.22, s * 0.048, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = this.palette.body;
      ctx.lineWidth = Math.max(0.6, s * 0.022);
      ctx.beginPath();
      ctx.moveTo(-s * 0.02, -s * 0.25);
      ctx.quadraticCurveTo(-s * 0.12, -s * 0.46, -s * 0.22, -s * 0.52);
      ctx.moveTo(s * 0.02, -s * 0.25);
      ctx.quadraticCurveTo(s * 0.12, -s * 0.46, s * 0.22, -s * 0.52);
      ctx.stroke();

      ctx.restore();
    }
  }

  class DustMote {
    constructor(width, height, isSpark = false) {
      this.reset(width, height, isSpark);
    }

    reset(width, height, isSpark = false) {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = rand(-0.22, 0.22);
      this.vy = isSpark ? rand(-1.2, -0.35) : rand(-0.35, -0.08);
      this.r = isSpark ? rand(1.4, 3.0) : rand(0.9, 2.2);
      this.alpha = rand(0.18, 0.62);
      this.phase = rand(0, Math.PI * 2);
      this.speed = rand(0.02, 0.05);
      this.isSpark = isSpark;
      this.life = 0;
      this.maxLife = isSpark ? rand(70, 130) : Infinity;
    }

    update(dt, width, height) {
      this.life += dt;
      this.phase += this.speed * dt;
      this.x += (this.vx + Math.sin(this.phase) * 0.15) * dt;
      this.y += this.vy * dt;

      if (!this.isSpark) {
        if (this.y < -10) this.y = height + 10;
        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
        return true;
      }
      return this.life < this.maxLife;
    }

    draw(ctx, dustSprite, brightness) {
      const shimmer = 0.55 + 0.45 * Math.sin(this.phase * 1.7);
      const fade = this.isSpark ? Math.max(0, 1 - this.life / this.maxLife) : 1;
      const a = Math.min(1, this.alpha * shimmer * fade * brightness);
      if (a <= 0.01) return;

      const size = this.r * 6.4;
      ctx.globalAlpha = a;
      ctx.drawImage(dustSprite, this.x - size * 0.5, this.y - size * 0.5, size, size);
    }
  }

  class ButterflyEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.sprites = createSprites();
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.butterflies = [];
      this.motes = [];
      this.sparks = [];
      this.lightBoost = 0.25;
      this.readingMode = false;
      this.pointer = { x: 0, y: 0, active: false };
      this.lastTime = 0;
      this.running = false;

      this._resize();
      window.addEventListener('resize', () => this._resize());
      window.addEventListener(
        'pointermove',
        (e) => {
          this.pointer.x = e.clientX;
          this.pointer.y = e.clientY;
          this.pointer.active = true;
        },
        { passive: true }
      );
      window.addEventListener('pointerleave', () => {
        this.pointer.active = false;
      });
    }

    _resize() {
      const vw = window.innerWidth;
      const dpr = vw < 760 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      this.width = vw;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    init(ambientCount = 8, moteCount = 34) {
      this.butterflies = [];
      this.motes = [];
      for (let i = 0; i < ambientCount; i++) {
        this.butterflies.push(new Butterfly(this.width, this.height));
      }
      for (let i = 0; i < moteCount; i++) {
        this.motes.push(new DustMote(this.width, this.height, false));
      }
      if (!this.running) {
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this._loop(t));
      }
    }

    setLightBoost(value) {
      this.lightBoost = value;
    }

    setReadingMode(enabled) {
      this.readingMode = Boolean(enabled);
    }

    burstFrom(x, y, count = 16, spreadSpeed = 2.6) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.28, 0.28);
        const speed = rand(1.3, spreadSpeed);
        this.butterflies.push(
          new Butterfly(this.width, this.height, {
            x: x + rand(-24, 24),
            y: y + rand(-24, 24),
            angle,
            speed,
            size: rand(15, 25),
            opacity: 0.1,
            targetOpacity: rand(0.82, 0.94),
            transient: this.butterflies.length >= 9,
            paletteIdx: Math.random() < 0.65 ? 0 : Math.floor(Math.random() * 3),
          })
        );
      }

      for (let i = 0; i < Math.min(28, count * 1.6); i++) {
        const spark = new DustMote(this.width, this.height, true);
        spark.x = x + rand(-60, 60);
        spark.y = y + rand(-60, 60);
        spark.vx = rand(-1.6, 1.6);
        spark.vy = rand(-2.2, 0.4);
        this.sparks.push(spark);
      }
    }

    _loop(now) {
      if (!this.running) return;
      const rawDt = Math.min(48, now - this.lastTime) / 16.666;
      this.lastTime = now;
      const dt = Math.max(0.4, rawDt);

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Draw cached golden dust motes & rising sparks
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const brightness = 0.7 + this.lightBoost * 0.7;
      for (let i = 0; i < this.motes.length; i++) {
        this.motes[i].update(dt, this.width, this.height);
        this.motes[i].draw(ctx, this.sprites.dustSprite, brightness);
      }
      this.sparks = this.sparks.filter((s) => {
        const alive = s.update(dt, this.width, this.height);
        if (alive) s.draw(ctx, this.sprites.dustSprite, 1.2);
        return alive;
      });
      ctx.restore();

      // Draw cached 3D butterflies
      this.butterflies = this.butterflies.filter((b) => {
        const alive = b.update(dt, this.width, this.height, this.pointer, this.readingMode);
        if (alive) b.draw(ctx, this.sprites);
        return alive;
      });

      requestAnimationFrame((t) => this._loop(t));
    }
  }

  global.ButterflyEngine = ButterflyEngine;
})(window);
