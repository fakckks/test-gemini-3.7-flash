import * as THREE from 'three';

// Procedural Texture Factory for Luxury Watch Elements
export class ProceduralTextures {
  // 1. Sunburst Dial Texture with Anisotropic Radial Brushing & Precision Minute Track
  static createDialTexture(colorHex = '#0c1e38', dialStyle = 'sunburst') {
    const size = 2048;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.49;

    // Base background fill
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, size, size);

    // Circular dial mask
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Radial gradient base
    const baseGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    baseGrad.addColorStop(0, colorHex);
    baseGrad.addColorStop(0.75, colorHex);
    baseGrad.addColorStop(1.0, '#04070c');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    if (dialStyle === 'sunburst') {
      // Draw radial micro-lines for authentic anisotropic sunburst shimmer
      const lines = 1200;
      for (let i = 0; i < lines; i++) {
        const angle = (i / lines) * Math.PI * 2;
        const shimmer = Math.sin(angle * 4) * 0.18 + (Math.sin(angle * 12) * 0.08) + (Math.random() * 0.05);
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, shimmer * 0.28)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
        ctx.stroke();
      }
    } else if (dialStyle === 'guilloche') {
      // Clous de Paris Guilloché pattern
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      const step = 28;
      for (let x = cx - r; x <= cx + r; x += step) {
        for (let y = cy - r; y <= cy + r; y += step) {
          const d = Math.hypot(x - cx, y - cy);
          if (d < r * 0.8) {
            ctx.strokeRect(x, y, step * 0.85, step * 0.85);
          }
        }
      }
    }

    // Outer Railroad Minute Track
    const trackR = r * 0.95;
    const innerTrackR = r * 0.88;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, trackR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, innerTrackR, 0, Math.PI * 2);
    ctx.stroke();

    // 60 Minute / Second tick marks
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const is5Min = i % 5 === 0;
      const startR = is5Min ? innerTrackR - 16 : innerTrackR;
      const endR = trackR;

      ctx.strokeStyle = is5Min ? 'rgba(255, 230, 180, 0.95)' : 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = is5Min ? 6 : 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * startR, cy + Math.sin(angle) * startR);
      ctx.lineTo(cx + Math.cos(angle) * endR, cy + Math.sin(angle) * endR);
      ctx.stroke();

      // Minute numerals (05, 10, 15, ..., 60)
      if (is5Min && i !== 0 && i !== 15 && i !== 45) {
        const numR = innerTrackR - 42;
        const num = i.toString().padStart(2, '0');
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '600 28px "Inter", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(num, cx + Math.cos(angle) * numR, cy + Math.sin(angle) * numR);
      }
    }

    // Brand Insignia & Horology Typography
    ctx.fillStyle = 'rgba(255, 240, 220, 0.95)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Brand Logo Crest
    ctx.font = '700 46px "Cinzel", "Playfair Display", "Times New Roman", serif';
    ctx.letterSpacing = '8px';
    ctx.fillText('A E T E R N A', cx, cy - r * 0.44);

    ctx.font = '600 22px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(212, 175, 55, 0.95)'; // Gold
    ctx.fillText('GENÈVE', cx, cy - r * 0.33);

    ctx.font = '600 22px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillText('DUAL-TIME CHRONOMETER', cx, cy + r * 0.42);

    ctx.font = '500 18px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillText('AUTOMATIC • 100M / 330FT', cx, cy + r * 0.51);

    // Swiss Made at 6 o'clock
    ctx.font = '600 16px "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillText('SWISS', cx - 80, cy + r * 0.88);
    ctx.fillText('MADE', cx + 80, cy + r * 0.88);

    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    return texture;
  }

  // 2. Dual-Tone 24-Hour GMT Bezel Texture
  static createBezelTexture(theme = 'pepsi') {
    const size = 2048;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size * 0.485;
    const innerR = size * 0.355;

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, size, size);

    // Color definitions
    let topColor = '#0d2b52'; // Night Blue
    let bottomColor = '#8a1818'; // Day Red

    if (theme === 'batman') {
      topColor = '#080c14'; // Black
      bottomColor = '#0b3c75'; // Blue
    } else if (theme === 'monochrome') {
      topColor = '#0f1318';
      bottomColor = '#1e242c';
    } else if (theme === 'green') {
      topColor = '#0a1a12';
      bottomColor = '#0e4727';
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
    ctx.clip();

    // Night Half
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 10, Math.PI, 0, false);
    ctx.lineTo(cx + outerR + 10, cy);
    ctx.lineTo(cx - outerR - 10, cy);
    ctx.closePath();
    ctx.fill();

    // Day Half
    ctx.fillStyle = bottomColor;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 10, 0, Math.PI, false);
    ctx.lineTo(cx - outerR - 10, cy);
    ctx.lineTo(cx + outerR + 10, cy);
    ctx.closePath();
    ctx.fill();

    // Ceramic glossy highlight texture
    const glossGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
    glossGrad.addColorStop(0, 'rgba(255,255,255,0.15)');
    glossGrad.addColorStop(0.5, 'rgba(0,0,0,0)');
    glossGrad.addColorStop(1, 'rgba(255,255,255,0.22)');
    ctx.fillStyle = glossGrad;
    ctx.fillRect(0, 0, size, size);

    // Bezel Markings (12 Above, 3 Right, 6 Below, 21 Left)
    const midR = (innerR + outerR) / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(angle) * midR;
      const y = cy + Math.sin(angle) * midR;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2);

      let label = '';
      if (i === 0) label = '12';
      else if (i === 3) label = '3';
      else if (i === 6) label = '6';
      else if (i === 9) label = '21';
      else if (i === 1) label = '1';
      else if (i === 2) label = '2';
      else if (i === 4) label = '4';
      else if (i === 5) label = '5';
      else if (i === 7) label = '7';
      else if (i === 8) label = '8';
      else if (i === 10) label = '10';
      else if (i === 11) label = '11';

      if (i === 0) {
        // Triangle + 12 at TOP
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -42);
        ctx.lineTo(-32, -18);
        ctx.lineTo(32, -18);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#80ffbb';
        ctx.beginPath();
        ctx.arc(0, -28, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '800 68px "Montserrat", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('12', 0, 18);
      } else {
        const isMajor = i % 3 === 0;
        ctx.font = isMajor ? '800 84px "Montserrat", sans-serif' : '600 62px "Montserrat", sans-serif';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillText(label, 2, 2);
        ctx.fillStyle = isMajor ? '#ffffff' : 'rgba(255, 255, 255, 0.85)';
        ctx.fillText(label, 0, 0);
      }
      ctx.restore();

      // Dot marker between hours
      const dotAngle = (i / 12) * Math.PI * 2 - Math.PI / 2 + (Math.PI / 12);
      const dotX = cx + Math.cos(dotAngle) * midR;
      const dotY = cy + Math.sin(dotAngle) * midR;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dotX, dotY, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    return texture;
  }

  // 3. Dynamic Crisp Date Window Texture
  static createDateTexture(dateNum = 14) {
    const w = 512;
    const h = 384;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Silver metallic disc background with subtle gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.5, '#f1f5f9');
    grad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Inner subtle aperture shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Crisp high-contrast date typography
    ctx.fillStyle = '#090d14';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 240px "Montserrat", "Inter", "Segoe UI", sans-serif';
    ctx.fillText(dateNum.toString(), w / 2, h / 2 + 10);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { texture, canvas, ctx };
  }

  // 4. Dynamic Crisp Day Window Texture (MONDAY to SUNDAY)
  static createDayTexture(dayName = 'FRIDAY') {
    const safeDayName = (typeof dayName === 'string' && dayName ? dayName : 'FRIDAY').toUpperCase();
    const w = 768;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.6, '#f1f5f9');
    grad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);

    ctx.fillStyle = '#090d14';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 130px "Montserrat", "Inter", sans-serif';
    ctx.letterSpacing = '6px';
    ctx.fillText(safeDayName, w / 2, h / 2 + 6);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { texture, canvas, ctx };
  }

  // 5. Secondary Timezone Subdial Texture (12 Above, 3 Right, 6 Below, 21 Left)
  static createDualTimeSubdialTexture() {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.48;

    // Concentric Guilloché Snailing pattern
    ctx.fillStyle = '#060a12';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    for (let rad = 10; rad < r; rad += 8) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer border
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.9)'; // Polished Gold
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    // 12-Hour / 24-Hour markings (12 above, 3 right, 6 below, 21 left)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const midR = r * 0.70;

    // 12 ticks for the hours
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const isCardinal = i % 3 === 0;

      const startR = isCardinal ? r * 0.84 : r * 0.89;
      const endR = r * 0.95;
      ctx.strokeStyle = isCardinal ? 'rgba(255, 230, 180, 0.95)' : 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = isCardinal ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * startR, cy + Math.sin(angle) * startR);
      ctx.lineTo(cx + Math.cos(angle) * endR, cy + Math.sin(angle) * endR);
      ctx.stroke();

      // Cardinal Numerals:
      // i = 0 -> TOP (ABOVE) -> 12
      // i = 3 -> RIGHT -> 3
      // i = 6 -> BOTTOM (BELOW) -> 6
      // i = 9 -> LEFT -> 21
      if (isCardinal) {
        let label = '12';
        if (i === 0) label = '12';
        else if (i === 3) label = '3';
        else if (i === 6) label = '6';
        else if (i === 9) label = '21';

        ctx.save();
        const x = cx + Math.cos(angle) * midR;
        const y = cy + Math.sin(angle) * midR;
        ctx.translate(x, y);
        ctx.font = '800 68px "Montserrat", sans-serif';
        ctx.fillStyle = i === 0 ? '#ef4444' : '#ffffff';
        ctx.fillText(label, 0, 0);
        ctx.restore();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }

  // 6. Movement Côtes de Genève Texture
  static createMovementTexture() {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#c8ced6';
    ctx.fillRect(0, 0, size, size);

    const stripeWidth = 50;
    for (let y = 0; y < size; y += stripeWidth) {
      const grad = ctx.createLinearGradient(0, y, 0, y + stripeWidth);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
      grad.addColorStop(0.5, 'rgba(120, 130, 145, 0.25)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, size, stripeWidth);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
      for (let x = 0; x < size; x += 3) {
        if (Math.random() > 0.4) {
          ctx.fillRect(x, y, 1, stripeWidth);
        }
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    return texture;
  }

  // 7. Leather Strap Texture
  static createLeatherTexture(color = '#2e1a10') {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 4;
    for (let y = 40; y < size; y += 90) {
      for (let x = 30; x < size; x += 110) {
        const jitterX = (Math.random() - 0.5) * 20;
        const jitterY = (Math.random() - 0.5) * 15;
        const w = 95 + (Math.random() - 0.5) * 20;
        const h = 75 + (Math.random() - 0.5) * 20;

        const cellGrad = ctx.createRadialGradient(x + w / 2, y + h / 2, 5, x + w / 2, y + h / 2, w / 1.5);
        cellGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
        cellGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.05)');
        cellGrad.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
        ctx.fillStyle = cellGrad;

        ctx.beginPath();
        ctx.roundRect(x + jitterX, y + jitterY, w, h, 14);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Stitch Lines
    const stitchColor = '#ecd5b3';
    ctx.fillStyle = stitchColor;
    const stitchW = 8;
    const stitchH = 26;

    for (let y = 20; y < size; y += 45) {
      ctx.save();
      ctx.translate(35, y);
      ctx.rotate(0.08);
      ctx.fillRect(-stitchW / 2, -stitchH / 2, stitchW, stitchH);
      ctx.restore();
    }

    for (let y = 20; y < size; y += 45) {
      ctx.save();
      ctx.translate(size - 35, y);
      ctx.rotate(-0.08);
      ctx.fillRect(-stitchW / 2, -stitchH / 2, stitchW, stitchH);
      ctx.restore();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 2);
    return texture;
  }
}
