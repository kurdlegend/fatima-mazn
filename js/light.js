/**
 * Volumetric Light Ray-Caster ("ڕووناکییەکی بێوێنە")
 * Draws warm golden champagne sunbeam shafts without washing out underlying conservatory details.
 */
(function (global) {
  'use strict';

  class VolumetricLightEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.intensity = 0;
      this.targetIntensity = 0;
      this.rays = [];
      this.running = false;
      this.time = 0;

      for (let i = 0; i < 18; i++) {
        this.rays.push({
          angle: (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.14,
          width: 0.045 + Math.random() * 0.085,
          speed: (Math.random() - 0.5) * 0.0018,
          phase: Math.random() * Math.PI * 2,
          lengthRatio: 0.65 + Math.random() * 0.45,
          opacity: 0.16 + Math.random() * 0.26,
        });
      }

      this._resize();
      this.canvas.style.display = 'none';
      window.addEventListener('resize', () => this._resize());
    }

    _resize() {
      const dpr = this.width < 760 ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.canvas.style.width = this.width + 'px';
      this.canvas.style.height = this.height + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setIntensity(value) {
      this.targetIntensity = Math.max(0, Math.min(1.0, value));
      if (this.targetIntensity > 0.01 && !this.running) {
        this.canvas.style.display = 'block';
        this.running = true;
        this._frame();
      }
    }

    _frame() {
      if (!this.running) return;
      this.time += 0.018;
      this.intensity += (this.targetIntensity - this.intensity) * 0.06;

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      if (this.intensity <= 0.005 && this.targetIntensity <= 0.005) {
        this.intensity = 0;
        this.running = false;
        this.canvas.style.display = 'none';
        return;
      }

      const cx = this.width * 0.5;
      const cy = this.height * 0.46;
      const maxR = Math.hypot(this.width, this.height) * 0.72;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Subtle warm golden-amber halo (transparent enough to show conservatory inside)
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.55);
      coreGrad.addColorStop(0, `rgba(255, 240, 195, ${this.intensity * 0.36})`);
      coreGrad.addColorStop(0.32, `rgba(248, 212, 132, ${this.intensity * 0.22})`);
      coreGrad.addColorStop(1, 'rgba(235, 184, 96, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Distinct golden sunbeam rays
      for (let i = 0; i < this.rays.length; i++) {
        const ray = this.rays[i];
        ray.angle += ray.speed;
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 1.3 + ray.phase);
        const alpha = ray.opacity * pulse * this.intensity;
        if (alpha <= 0.008) continue;

        const rLen = maxR * ray.lengthRatio;
        const a1 = ray.angle - ray.width * 0.5;
        const a2 = ray.angle + ray.width * 0.5;

        const rayGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, rLen);
        rayGrad.addColorStop(0, `rgba(255, 242, 198, ${alpha * 0.75})`);
        rayGrad.addColorStop(0.48, `rgba(245, 204, 120, ${alpha * 0.38})`);
        rayGrad.addColorStop(1, 'rgba(245, 204, 120, 0)');

        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a1) * rLen, cy + Math.sin(a1) * rLen);
        ctx.lineTo(cx + Math.cos(a2) * rLen, cy + Math.sin(a2) * rLen);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
      requestAnimationFrame(() => this._frame());
    }
  }

  global.VolumetricLightEngine = VolumetricLightEngine;
})(window);
