import { useEffect, useRef } from "react";
import * as THREE from "three";

/* ================================================================== */
/*  HeroScene3D — a quiet, lit 3D diorama behind the homepage hero.  */
/*  Three.js skills applied:                                           */
/*   · textures  — procedural CanvasTextures (dot-grip emerald map +   */
/*     bump, diagonal-stripe amber map, soft sprite for particles),    */
/*     sRGB colour space, RepeatWrapping, anisotropy from the GPU.     */
/*   · lighting  — three-point rig (warm key / amber point fill /      */
/*     emerald rim directional) over a hemisphere ambient.             */
/*   · animation — THREE.Clock delta loop, sinusoidal float offsets,   */
/*     exponential smooth-damping toward pointer + scroll parallax.    */
/*  Perf rules: DPR clamped to 2, pauses off-screen (Intersection-    */
/*  Observer) and for reduced-motion (one static frame), full dispose  */
/*  on unmount, desktop-width only.                                    */
/* ================================================================== */

function makeDotTexture(base: string, dot: string, speckle: string): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = dot;
  const step = 32;
  for (let y = step / 2; y < s + step; y += step) {
    for (let x = step / 2; x < s + step; x += step) {
      ctx.beginPath();
      ctx.arc(x + ((y / step) % 2 ? step / 2 : 0), y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = speckle;
  for (let i = 0; i < 900; i++) {
    ctx.globalAlpha = Math.random() * 0.16;
    ctx.fillRect(Math.random() * s, Math.random() * s, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeStripeTexture(): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#E8930C";
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = "#F7CE7E";
  ctx.lineWidth = 13;
  for (let x = -s; x < s * 2; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, s + 6);
    ctx.lineTo(x + s, -6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function makeSpriteTexture(): THREE.CanvasTexture {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = s; c.height = s;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (mount.clientWidth < 1024) return; // desktop hero only; CSS also hides it

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let disposed = false;
    const disposables: { dispose: () => void }[] = [];

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);
    disposables.push(renderer);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / Math.max(1, mount.clientHeight), 0.1, 100);
    camera.position.set(0, 0, 9);

    /* ---- three-point lighting rig + hemisphere ambient ---- */
    scene.add(new THREE.HemisphereLight(0xf2fff7, 0x0a211b, 0.55));
    const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
    key.position.set(5, 6, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x2fe6a8, 1.5);
    rim.position.set(-6, 3, -6);
    scene.add(rim);
    const fill = new THREE.PointLight(0xee9b1b, 26, 0, 2);
    fill.position.set(-6, -2, 4);
    scene.add(fill);

    /* ---- procedural textures ---- */
    const dotTex = makeDotTexture("#0B7A5A", "#57D9A8", "#06392A");
    dotTex.anisotropy = maxAniso;
    const stripeTex = makeStripeTexture();
    stripeTex.anisotropy = maxAniso;
    const spriteTex = makeSpriteTexture();
    disposables.push(dotTex, stripeTex, spriteTex);

    const group = new THREE.Group();
    scene.add(group);
    const floaters: { obj: THREE.Object3D; baseY: number; speed: number; amp: number; phase: number }[] = [];
    const track = (obj: THREE.Object3D, speed: number, amp: number, phase: number) => {
      floaters.push({ obj, baseY: obj.position.y, speed, amp, phase });
      group.add(obj);
      return obj;
    };

    const gem = track(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.12, 1),
        new THREE.MeshStandardMaterial({ map: dotTex, bumpMap: dotTex, bumpScale: 0.35, flatShading: true, roughness: 0.38, metalness: 0.12 }),
      ),
      0.55, 0.14, 0,
    );
    gem.position.set(2.5, 2.05, -0.6);
    gem.scale.setScalar(1.28);
    gem.rotation.set(0.3, 0.6, 0.1);

    const ring = track(
      new THREE.Mesh(
        new THREE.TorusGeometry(1.62, 0.15, 20, 80),
        new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.3, metalness: 0.55 }),
      ),
      0.4, 0.18, 2.1,
    );
    ring.position.copy(gem.position);
    ring.rotation.set(1.15, 0.35, 0.2);

    const orbA = track(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 32, 24),
        new THREE.MeshStandardMaterial({ map: dotTex, roughness: 0.25, metalness: 0.1 }),
      ),
      0.7, 0.16, 1.2,
    );
    orbA.position.set(5.3, -2.05, 0.6);

    const orbB = track(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 28, 20),
        new THREE.MeshStandardMaterial({ color: 0xf2a93b, roughness: 0.28, metalness: 0.35 }),
      ),
      0.9, 0.2, 4.0,
    );
    orbB.position.set(5.55, 0.95, 0.8);

    const shardGeo = new THREE.OctahedronGeometry(0.22, 0);
    const shardMat = new THREE.MeshStandardMaterial({ color: 0x0e9f6e, flatShading: true, roughness: 0.35, metalness: 0.2 });
    [[1.5, 2.6, -1.5], [5.7, 2.4, -1], [4.9, -2.7, -0.5]].forEach(([x, y, z], i) => {
      const shard = track(new THREE.Mesh(shardGeo, shardMat), 0.65 + i * 0.18, 0.2, i * 2.2);
      shard.position.set(x, y, z);
      shard.rotation.set(i * 0.7, i * 1.1, 0.3);
    });

    /* ---- drifting particle dust ---- */
    const COUNT = 240;
    const pos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = -5.5 + Math.random() * 12;
      pos[i * 3 + 1] = -3.2 + Math.random() * 6.4;
      pos[i * 3 + 2] = -4 + Math.random() * 5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ size: 0.09, map: spriteTex, color: 0x1d7a5c, transparent: true, opacity: 0.65, depthWrite: false, sizeAttenuation: true }),
    );
    group.add(particles);

    /* ---- pointer + scroll parallax (smooth-damped) ---- */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.ty = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });

    const clock = new THREE.Clock();
    const renderFrame = (t: number, dt: number) => {
      const k = 1 - Math.exp(-dt * 3.2);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      const sy = Math.min(window.scrollY, 1400);
      group.rotation.y = pointer.x * 0.22 + sy * 0.00035;
      group.rotation.x = pointer.y * 0.12;
      group.position.y = Math.sin(t * 0.5) * 0.06 + sy * 0.0006;
      gem.rotation.y += dt * 0.14;
      gem.rotation.x = 0.3 + Math.sin(t * 0.4) * 0.1;
      ring.rotation.z += dt * 0.12;
      ring.rotation.x = 1.15 + Math.sin(t * 0.3) * 0.12;
      for (const f of floaters) f.obj.position.y = f.baseY + Math.sin(t * f.speed + f.phase) * f.amp;
      particles.rotation.y = t * 0.012;
      renderer.render(scene, camera);
    };

    let visible = true;
    const loop = () => {
      if (disposed) return;
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      renderFrame(clock.elapsedTime, dt);
    };

    if (reduced) {
      renderFrame(0, 0.016);
    } else {
      loop();
    }

    const io = new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.02 });
    io.observe(mount);
    const ro = new ResizeObserver(() => {
      const w = mount.clientWidth, h = mount.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (reduced) renderFrame(0, 0.016);
    });
    ro.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      group.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((mm) => mm.dispose());
        }
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="hero3d" aria-hidden="true" />;
}
