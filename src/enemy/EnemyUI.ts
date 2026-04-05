import * as THREE from "three";

export class EnemyUI {
  private sprite: THREE.Sprite;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private displayedHealth = 1;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 512; // Higher resolution
    this.canvas.height = 128;

    this.ctx = this.canvas.getContext("2d")!;

    const texture = new THREE.CanvasTexture(this.canvas);
    texture.minFilter = THREE.LinearFilter;

    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });

    this.sprite = new THREE.Sprite(material);
    this.sprite.scale.set(1.5, 0.375, 1);
    this.sprite.position.y = 1.2; // Position above head
  }

  public get object(): THREE.Sprite {
    return this.sprite;
  }

  public update(current: number, max: number) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    const target = current / max;
    this.displayedHealth += (target - this.displayedHealth) * 0.15;

    ctx.clearRect(0, 0, w, h);

    // Background Shadow/Glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";

    // Outer Frame
    const padding = 10;
    const bx = padding;
    const by = h / 2 - 20;
    const bw = w - padding * 2;
    const bh = 40;

    // Draw background bar
    this.drawStyledRect(ctx, bx, by, bw, bh, 4, "rgba(20, 20, 25, 0.8)", "rgba(255, 255, 255, 0.1)");

    // Draw health fill
    const fillWidth = Math.max(0, this.displayedHealth * bw);
    if (fillWidth > 0) {
      const gradient = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      const color = this.getHealthColor(this.displayedHealth);
      gradient.addColorStop(0, color.start);
      gradient.addColorStop(1, color.end);

      ctx.shadowBlur = 20;
      ctx.shadowColor = color.glow;
      
      this.drawStyledRect(ctx, bx, by, fillWidth, bh, 4, gradient);
      
      // Add a highlight shine
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
      ctx.fillRect(bx, by, fillWidth, bh / 2);
    }

    // Segment lines for a "digital" look
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
    ctx.lineWidth = 2;
    for (let i = 1; i < 10; i++) {
      const x = bx + (bw / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, by);
      ctx.lineTo(x, by + bh);
      ctx.stroke();
    }

    (this.sprite.material as THREE.SpriteMaterial).map!.needsUpdate = true;
  }

  private getHealthColor(value: number) {
    if (value > 0.6) {
      return { start: "#00f2ff", end: "#006aff", glow: "rgba(0, 242, 255, 0.5)" }; // Cyan/Blue
    } else if (value > 0.3) {
      return { start: "#ffea00", end: "#ff9500", glow: "rgba(255, 234, 0, 0.5)" }; // Yellow/Orange
    } else {
      return { start: "#ff004c", end: "#ff0000", glow: "rgba(255, 0, 76, 0.5)" }; // Pink/Red
    }
  }

  private drawStyledRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string | CanvasGradient,
    stroke?: string
  ) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
    
    ctx.fillStyle = fill;
    ctx.fill();

    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

