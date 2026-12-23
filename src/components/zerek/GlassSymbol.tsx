import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Bolha de metal líquido, a mesma forma do Zerek Atlas. */
export default function GlassSymbol({ dark }: { dark: boolean }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gl: THREE.WebGLRenderer;
    try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    gl.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = dark ? 1 : 1.15;
    gl.domElement.style.cssText = "width:100%;height:100%;display:block";
    el.appendChild(gl.domElement);

    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.035).texture;
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    cam.position.z = 5.2;

    const geo = new THREE.SphereGeometry(1, 128, 96);
    const mat = new THREE.MeshPhysicalMaterial({
      color: dark ? 0x2c2c2c : 0xd6d6d4, metalness: 1, roughness: 0.13,
      clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: dark ? 1.25 : 1.1,
    });
    // A deformação roda na placa de vídeo: a página não trava enquanto a bolha se mexe.
    const time = { value: 2 };
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uT = time;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", `#include <common>
          uniform float uT;
          vec3 blob(vec3 p) {
            float n = sin(p.x * 2.1 + uT * .9) * .16 + sin(p.y * 3.3 + uT * .7 + 1.3) * .12
              + sin(p.z * 2.7 + uT * 1.1 + 2.1) * .1 + sin((p.x + p.y) * 4.2 + uT * .5) * .05;
            return p * .98 * (1. + n);
          }`)
        .replace("#include <beginnormal_vertex>", `
          vec3 p0 = normalize(position);
          vec3 ta = normalize(cross(p0, abs(p0.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.)));
          vec3 tb = cross(p0, ta);
          vec3 b0 = blob(p0);
          vec3 objectNormal = normalize(cross(blob(normalize(p0 + ta * .01)) - b0, blob(normalize(p0 + tb * .01)) - b0));`)
        .replace("#include <begin_vertex>", "vec3 transformed = b0;");
    };
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    const key = new THREE.DirectionalLight(0xffffff, dark ? 1.6 : 2.2);
    key.position.set(-3, 4, 5);
    scene.add(key);

    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      m.tx = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -2, 2);
      m.ty = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -2, 2);
    };
    addEventListener("pointermove", move, { passive: true });

    const t0 = performance.now();
    const draw = () => {
      const t = still ? 2 : (performance.now() - t0) / 1000 + 2;
      time.value = t;
      m.x += (m.tx - m.x) * 0.04;
      m.y += (m.ty - m.y) * 0.04;
      mesh.rotation.set(Math.sin(t * 0.3) * 0.2 + m.y * 0.3, t * 0.18 + m.x * 0.4, 0);
      mesh.position.y = Math.sin(t * 0.8) * 0.05;
      gl.render(scene, cam);
    };
    const size = () => {
      gl.setSize(el.clientWidth, el.clientHeight, false);
      cam.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      cam.updateProjectionMatrix();
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);

    let raf = 0;
    // Máquina lenta: baixa a resolução uma vez em vez de engasgar.
    let frames = 0, since = 0, reduced = false;
    const loop = () => {
      const now = performance.now();
      if (!frames++) since = now;
      if (!reduced && frames === 24) {
        if ((now - since) / 23 > 40) { reduced = true; gl.setPixelRatio(0.8); size(); }
        frames = 0;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) loop();
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move);
      geo.dispose(); mat.dispose(); pm.dispose(); gl.dispose(); gl.domElement.remove();
    };
  }, [dark]);

  return (
    <div className="relative size-full" aria-hidden="true">
      <div className="absolute bottom-[11%] left-1/2 h-6 w-[34%] -translate-x-1/2 rounded-[50%] bg-black/25 blur-xl dark:bg-black/70" />
      <div ref={host} className="absolute inset-0" />
    </div>
  );
}
