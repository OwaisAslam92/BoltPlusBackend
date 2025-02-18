import { BOLTZAP_CONFIG } from '_app/config';

const fs = require('fs');
const { join } = require('path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

GlobalFonts.registerFromPath(join(__dirname, '..', 'fonts', 'AppleColorEmoji@2x.ttf'), 'AppleEmoji');

const drawName = (ctx: any, name: string) => {
  let x = 70;
  const y = 380;
  const chars = Array.from(name);
  chars.forEach((ch) => {
    if (/[^a-zA-Z0-9]/.test(ch) === false) {
      ctx.font = '500 30px Ubuntu';
      ctx.fillText(ch, x, y);
    } else {
      ctx.font = '30px AppleEmoji';
      ctx.fillText(ch, x, y + 3);
    }

    const meausure = ctx.measureText(ch);
    x = x + meausure.width;
  });
};

export const createNftImage = async (name: string) => {
  const canvas = createCanvas(422, 519);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  const image = await loadImage(BOLTZAP_CONFIG.NFT_BACKGROUND);
  ctx.drawImage(image, 0, 0, 422, 519);
  drawName(ctx, name);
  fs.writeFileSync(join(__dirname, '/../..', 'generated.png'), canvas.toBuffer('image/png'));
  return join(__dirname, '/../..', 'generated.png');
};
