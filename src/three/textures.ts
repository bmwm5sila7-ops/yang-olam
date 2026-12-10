import * as THREE from 'three';

export interface ProceduralTextureSet {
  windowTextures: THREE.CanvasTexture[];
  billboardTextures: THREE.CanvasTexture[];
  roadTexture: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createWindowFacadeCanvas(
  accentHex: string,
  secondaryHex: string,
  seed: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#070B16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cols = 8;
  const rows = 24;
  const padX = 6;
  const padY = 5;
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;

  let pseudo = seed * 9301 + 49297;
  const nextRand = () => {
    pseudo = (pseudo * 9301 + 49297) % 233280;
    return pseudo / 233280;
  };

  for (let r = 0; r < rows; r++) {
    const floorLitBias = r % 5 === 0 ? 0.85 : 0.45;
    for (let c = 0; c < cols; c++) {
      const rnd = nextRand();
      if (rnd < floorLitBias) {
        const isAccent = rnd < 0.14;
        const isWarm = rnd > 0.36;
        ctx.fillStyle = isAccent
          ? secondaryHex
          : isWarm
            ? '#E0F2FE'
            : accentHex;
        ctx.globalAlpha = 0.55 + nextRand() * 0.45;
      } else {
        ctx.fillStyle = '#11192E';
        ctx.globalAlpha = 0.7;
      }
      ctx.fillRect(
        c * cellW + padX * 0.5,
        r * cellH + padY * 0.5,
        cellW - padX,
        cellH - padY,
      );
    }
  }

  // Vertical architectural neon accent strips
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = accentHex;
  ctx.fillRect(2, 0, 3, canvas.height);
  ctx.fillRect(canvas.width - 5, 0, 3, canvas.height);

  return canvas;
}

function createBillboardCanvas(
  title: string,
  subtitle: string,
  bgStart: string,
  bgEnd: string,
  accent: string,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, bgStart);
  grad.addColorStop(1, bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle geometric grid
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Border frame
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  // Accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(36, 48, 64, 6);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px Outfit, sans-serif';
  ctx.fillText(title, 36, 118);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 36, 168);

  ctx.fillStyle = accent;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('MY WORLD · KELAJAK SHAHRI', 36, 212);

  return canvas;
}

function createRoadSurfaceCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle asphalt grain
  ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
  for (let i = 0; i < 400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillRect(x, y, 2, 2);
  }

  // Glowing edge lanes
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(10, 0, 4, 256);
  ctx.fillRect(242, 0, 4, 256);

  // Dashed center lane
  ctx.fillStyle = '#38BDF8';
  for (let y = 12; y < 256; y += 44) {
    ctx.fillRect(125, y, 6, 24);
  }

  return canvas;
}

function createContactShadowCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.32)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  return canvas;
}

export function createCityTextures(maxAnisotropy: number): ProceduralTextureSet {
  const windowTextures = [
    configureTexture(createWindowFacadeCanvas('#38BDF8', '#A855F7', 11), maxAnisotropy, 1, 2),
    configureTexture(createWindowFacadeCanvas('#22D3EE', '#60A5FA', 27), maxAnisotropy, 1, 2),
    configureTexture(createWindowFacadeCanvas('#818CF8', '#34D399', 43), maxAnisotropy, 1, 2),
  ];

  const billboardTextures = [
    configureTexture(
      createBillboardCanvas('MY WORLD', 'Kelajak texnologiyalari markazi', '#081229', '#1E1B4B', '#38BDF8'),
      maxAnisotropy,
    ),
    configureTexture(
      createBillboardCanvas('AQLLI ENERGIA', '100% ekologik toza tarmoq', '#042F2E', '#0F172A', '#34D399'),
      maxAnisotropy,
    ),
    configureTexture(
      createBillboardCanvas('SKY MOBILITY', 'Avtonom havo yo‘llari tizimi', '#1E1B4B', '#090D1F', '#C084FC'),
      maxAnisotropy,
    ),
    configureTexture(
      createBillboardCanvas('DIGITAL PLAZA', 'Interaktiv shahar maydoni', '#0F172A', '#1E293B', '#22D3EE'),
      maxAnisotropy,
    ),
  ];

  const roadTexture = configureTexture(createRoadSurfaceCanvas(), maxAnisotropy, 1, 14);
  const contactShadowTexture = configureTexture(createContactShadowCanvas(), maxAnisotropy);

  return {
    windowTextures,
    billboardTextures,
    roadTexture,
    contactShadowTexture,
    dispose: () => {
      windowTextures.forEach((t) => t.dispose());
      billboardTextures.forEach((t) => t.dispose());
      roadTexture.dispose();
      contactShadowTexture.dispose();
    },
  };
}
