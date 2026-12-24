import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { bestFilm, variant } from "@/lib/media";
import type { Photo } from "./photos";

const VERTEX = /* glsl */ `
  uniform float uAngle, uHalf, uRadius, uHeight, uSpeed, uOpen, uMirror;
  varying vec2 vUv;
  varying float vAngle;
  void main() {
    float a = uAngle + position.x * 2.0 * uHalf;
    float y = position.y * uHeight;
    // Turning fast bends the row like a flag.
    y += sin(a * 2.2) * uSpeed * uHeight;
    y -= (1.0 - uOpen) * uHeight * (1.1 + abs(a) * 0.9);
    if (uMirror > 0.5) y = -uHeight * 1.03 - y;
    vUv = uv;
    vAngle = a;
    gl_Position = projectionMatrix * modelViewMatrix *
      vec4(uRadius * sin(a), y, -uRadius * cos(a), 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uCrop;
  uniform float uHover, uMirror, uReady;
  varying vec2 vUv;
  varying float vAngle;
  void main() {
    vec2 uv = (vUv - 0.5) * uCrop / (1.0 + uHover * 0.05) + 0.5;
    vec3 c = texture2D(uMap, uv).rgb;
    // One lamp overhead: the photo in front is lit, the sides fall off.
    c *= mix(1.0, 0.34, smoothstep(0.3, 1.45, abs(vAngle)));
    c *= 1.0 + uHover * 0.08;
    float alpha = uReady;
    if (uMirror > 0.5) alpha *= 0.26 * pow(1.0 - min(1.0, vUv.y * 2.4), 1.8);
    gl_FragColor = vec4(c, alpha);
  }
`;

export type Rect = { x: number; y: number; width: number; height: number };

type Handlers = {
  onFront: (index: number) => void;
  onOpen: (index: number, from: Rect) => void;
};

/**
 * Photos on the inside of a cylinder, seen from its centre. Distances are in
 * CSS pixels: the camera sits 2R from the axis, so the front is drawn at 2/3.
 */
export class Ring {
  /** 0 to 1 along the section's scroll. */
  scroll = 0;
  /** 0 below the floor, 1 hanging in place. */
  open = 0;
  /** Holds every film on its current frame. */
  still = false;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera();
  private geometry = new THREE.PlaneGeometry(1, 1, 36, 1);
  private items: {
    photo: Photo;
    centre: number;
    half: number;
    uniforms: Record<string, THREE.IUniform>;
    meshes: THREE.Mesh[];
    film?: HTMLVideoElement;
  }[];
  private radius = 1;
  private height = 1;
  private total = 1;
  private width = 1;
  private screen = 1;
  private at = 0;
  private drag = 0;
  private fling = 0;
  private front = -1;
  private hover = -1;
  private press: { x: number; y: number; last: number; moved: boolean } | null =
    null;
  private running = false;
  private abort = new AbortController();
  private resize: ResizeObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    photos: Photo[],
    private handlers: Handlers,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const loader = new THREE.TextureLoader();
    const small = innerWidth <= 900;
    this.items = photos.map((photo) => {
      const uniforms: Record<string, THREE.IUniform> = {
        uMap: { value: null },
        uCrop: { value: new THREE.Vector2(1, 1) },
        uAngle: { value: 0 },
        uHalf: { value: 0 },
        uRadius: { value: 1 },
        uHeight: { value: 1 },
        uSpeed: { value: 0 },
        uOpen: { value: 0 },
        uHover: { value: 0 },
        uReady: { value: 0 },
      };
      const texture = loader.load(
        small ? variant(photo.src, "800") : photo.src,
        () => {
          gsap.to(uniforms.uReady, { value: 1, duration: 0.6 });
        },
      );
      texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      uniforms.uMap.value = texture;
      const meshes = [0, 1].map((mirror) => {
        const mesh = new THREE.Mesh(
          this.geometry,
          new THREE.ShaderMaterial({
            vertexShader: VERTEX,
            fragmentShader: FRAGMENT,
            uniforms: { ...uniforms, uMirror: { value: mirror } },
            transparent: true,
            depthTest: false,
            side: THREE.DoubleSide,
          }),
        );
        mesh.frustumCulled = false;
        this.scene.add(mesh);
        return mesh;
      });
      return { photo, centre: 0, half: 0, uniforms, meshes };
    });
    this.resize = new ResizeObserver(() => this.layout());
    this.resize.observe(canvas);
    this.layout();
    this.listen();
  }

  private layout() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    const wide = w / h >= 1.2;
    this.width = w;
    this.screen = h;
    this.height = 1.5 * (wide ? h * 0.5 : Math.min(h * 0.47, w * 1.08));
    this.radius = wide ? w * 0.62 : Math.max(w * 0.6, this.height * 1.2);
    const eye = 2 * this.radius;
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / eye));
    this.camera.aspect = w / h;
    this.camera.near = eye * 0.05;
    this.camera.far = eye * 3;
    this.camera.position.z = eye;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);

    const gap = (wide ? 26 : 16) / this.radius;
    let cursor = 0;
    for (const item of this.items) {
      const own = item.photo.width / item.photo.height;
      const aspect = Math.min(own, wide ? 1.6 : 0.95);
      item.half = (this.height * aspect) / this.radius / 2;
      if (cursor === 0) cursor = -item.half;
      item.centre = cursor + item.half;
      cursor += item.half * 2 + gap;
      item.uniforms.uCrop.value.set(aspect / own, 1);
      item.uniforms.uHalf.value = item.half;
      item.uniforms.uRadius.value = this.radius;
      item.uniforms.uHeight.value = this.height;
    }
    this.total = cursor + this.items[0].half;
    this.draw();
  }

  private wrap(angle: number) {
    return angle - this.total * Math.round(angle / this.total);
  }

  /** Which photo is under a point of the canvas, if any. */
  private pick(clientX: number, clientY: number) {
    const box = this.canvas.getBoundingClientRect();
    const x = clientX - box.left - this.width / 2;
    const y = box.top + this.screen / 2 - clientY;
    const eye = 2 * this.radius;
    const a = x * x + eye * eye;
    const c = eye * eye - this.radius * this.radius;
    const d = eye ** 4 - a * c;
    if (d < 0) return -1;
    const t = (eye * eye + Math.sqrt(d)) / a;
    if (Math.abs(y * t) > this.height / 2) return -1;
    const angle = Math.atan2(x * t, eye * t - eye);
    return this.items.findIndex(
      (item) => Math.abs(this.wrap(item.centre - this.at) - angle) < item.half,
    );
  }

  /** Where a photo is drawn, in viewport pixels. */
  rect(index: number): Rect {
    const box = this.canvas.getBoundingClientRect();
    const { half, centre } = this.items[index];
    const angle = this.wrap(centre - this.at);
    const project = (a: number) =>
      (2 * this.radius * this.radius * Math.sin(a)) /
      (2 * this.radius + this.radius * Math.cos(a));
    const left = project(angle - half);
    const right = project(angle + half);
    const height = (this.height * 2) / (2 + Math.cos(angle));
    return {
      x: box.left + this.width / 2 + left,
      y: box.top + (this.screen - height) / 2,
      width: right - left,
      height,
    };
  }

  /** Turns the shortest way until a photo faces the visitor. */
  face(index: number) {
    this.fling = 0;
    this.hover = index;
    this.drag += this.wrap(this.items[index].centre - this.target());
  }

  /** One photo to the left or to the right. */
  step(by: 1 | -1) {
    const count = this.items.length;
    this.face((this.front + by + count) % count);
  }

  /** The film facing the visitor moves; it is only fetched at that point. */
  private roll(front: number) {
    this.items.forEach((item, i) => {
      if (i !== front || !this.running || this.still) {
        item.film?.pause();
        return;
      }
      if (!item.photo.loop) return;
      if (!item.film) {
        const film = document.createElement("video");
        film.muted = film.loop = film.playsInline = true;
        film.src = bestFilm(item.photo.loop);
        // The photo stays until there is a frame to show in its place.
        film.addEventListener(
          "timeupdate",
          () => {
            const { uMap } = item.uniforms;
            uMap.value.dispose();
            uMap.value = new THREE.VideoTexture(film);
            // Without this a film paused right away would stay black.
            uMap.value.needsUpdate = true;
          },
          { once: true, signal: this.abort.signal },
        );
        item.film = film;
      }
      if (item.film.paused) item.film.play().catch(() => {});
    });
  }

  private target() {
    return this.scroll * this.items[this.items.length - 1].centre + this.drag;
  }

  private listen() {
    const { canvas } = this;
    const { signal } = this.abort;
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button) return;
        this.press = {
          x: e.clientX,
          y: e.clientY,
          last: e.clientX,
          moved: false,
        };
        this.fling = 0;
      },
      { signal },
    );
    window.addEventListener(
      "pointermove",
      (e) => {
        const { press } = this;
        if (!press) {
          if (e.pointerType === "mouse")
            this.hover =
              e.target === canvas ? this.pick(e.clientX, e.clientY) : -1;
          canvas.style.cursor = this.hover < 0 ? "grab" : "pointer";
          return;
        }
        if (
          !press.moved &&
          Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6
        )
          press.moved = true;
        if (!press.moved) return;
        canvas.style.cursor = "grabbing";
        const turn = -(e.clientX - press.last) / (this.radius / 1.5);
        press.last = e.clientX;
        this.drag += turn;
        this.fling = turn;
      },
      { signal },
    );
    window.addEventListener(
      "pointerup",
      (e) => {
        const { press } = this;
        this.press = null;
        if (!press || press.moved || e.target !== canvas) return;
        const index = this.pick(e.clientX, e.clientY);
        if (index >= 0) this.handlers.onOpen(index, this.rect(index));
      },
      { signal },
    );
    window.addEventListener(
      "pointercancel",
      () => {
        this.press = null;
        this.fling = 0;
      },
      { signal },
    );
  }

  private tick = (_time: number, delta: number) => {
    const frames = Math.min(delta / 16.67, 3);
    if (!this.press) {
      this.drag += this.fling * frames;
      this.fling *= 0.94 ** frames;
    }
    const step = (this.target() - this.at) * (1 - 0.88 ** frames);
    this.at += step;
    const speed = THREE.MathUtils.clamp((step / frames) * 1.6, -0.09, 0.09);
    let front = 0;
    let best = Infinity;
    this.items.forEach((item, i) => {
      const angle = this.wrap(item.centre - this.at);
      const u = item.uniforms;
      u.uAngle.value = angle;
      u.uSpeed.value += (speed - u.uSpeed.value) * 0.12 * frames;
      u.uOpen.value = this.open;
      u.uHover.value +=
        ((i === this.hover ? 1 : 0) - u.uHover.value) * 0.12 * frames;
      for (const mesh of item.meshes)
        mesh.visible = Math.abs(angle) - item.half < 1.75;
      if (Math.abs(angle) < best) {
        best = Math.abs(angle);
        front = i;
      }
    });
    if (front !== this.front) {
      this.front = front;
      this.handlers.onFront(front);
    }
    this.roll(front);
    this.draw();
  };

  private draw() {
    this.renderer.render(this.scene, this.camera);
  }

  run(on: boolean) {
    if (on === this.running) return;
    this.running = on;
    if (on) gsap.ticker.add(this.tick);
    else {
      gsap.ticker.remove(this.tick);
      this.roll(-1);
    }
  }

  dispose() {
    this.run(false);
    this.abort.abort();
    this.resize.disconnect();
    this.geometry.dispose();
    for (const { uniforms, meshes, film } of this.items) {
      film?.removeAttribute("src");
      film?.load();
      uniforms.uMap.value?.dispose();
      for (const mesh of meshes) (mesh.material as THREE.Material).dispose();
    }
    this.renderer.dispose();
  }
}
