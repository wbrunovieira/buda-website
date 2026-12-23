import { CanvasTexture } from "three";

/** The name stitched on the belt, drawn with the site's own typeface. */
export function createEmbroidery(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const texture = new CanvasTexture(canvas);
  texture.anisotropy = 8;
  const ctx = canvas.getContext("2d");
  if (!ctx) return texture;

  const family = getComputedStyle(document.body).fontFamily;
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = `900 300px ${family}`;
    ctx.fontStretch = "expanded";
    const m = ctx.measureText(text);
    const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const scale = Math.min(980 / m.width, 236 / height);
    ctx.setTransform(scale, 0, 0, scale, 512, 128 + (height * scale) / 2);
    ctx.fillText(text, 0, -m.actualBoundingBoxDescent);
    ctx.resetTransform();
    texture.needsUpdate = true;
  };
  draw();
  document.fonts.load(`900 300px ${family}`, text).then(draw, () => {});
  return texture;
}
