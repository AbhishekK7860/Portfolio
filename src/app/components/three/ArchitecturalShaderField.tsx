"use client";

/**
 * Custom Three.js GLSL topographic contour field (ThreeUI-inspired pattern).
 * Pointer-reactive, DPR-capped, offscreen-paused, full GPU disposal on unmount.
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface ArchitecturalShaderFieldProps {
  variant: "paper" | "night";
  className?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uIsNight;

  float field(vec2 p, float t, vec2 m) {
    float wave = sin(p.x * 2.1 + t * 0.22) * cos(p.y * 1.8 - t * 0.16);
    wave += 0.45 * sin((p.x + p.y) * 1.5 - t * 0.18);
    float d = length(p - m);
    wave += 0.65 * exp(-d * 1.4) * sin(d * 6.0 - t * 0.9);
    return wave;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (vUv - 0.5) * aspect * 3.0;
    vec2 m = (uMouse - 0.5) * aspect * 3.0;

    float v = field(p, uTime, m);
    float lines = abs(fract(v * 3.4) - 0.5);
    float fw = fwidth(v * 3.4);
    float contour = 1.0 - smoothstep(0.015, 0.015 + max(fw * 1.6, 0.001), lines);

    float distToMouse = length(p - m);
    float focus = exp(-distToMouse * 1.15);

    if (uIsNight > 0.5) {
      vec3 baseLine = vec3(0.45, 0.46, 0.50);
      vec3 accentLine = vec3(0.88, 0.31, 0.15);
      vec3 col = mix(baseLine, accentLine, focus * 0.65);
      float alpha = contour * (0.09 + focus * 0.18);
      gl_FragColor = vec4(col, alpha);
    } else {
      vec3 baseLine = vec3(0.07, 0.07, 0.08);
      vec3 accentLine = vec3(0.72, 0.23, 0.09);
      vec3 col = mix(baseLine, accentLine, focus * 0.5);
      float alpha = contour * (0.055 + focus * 0.11);
      gl_FragColor = vec4(col, alpha);
    }
  }
`;

export function ArchitecturalShaderField({
  variant,
  className = "",
}: ArchitecturalShaderFieldProps) {
  const reduced = usePrefersReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch (error: unknown) {
      console.warn("[ArchitecturalShaderField] WebGL unavailable:", error);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.62, 0.45) },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uIsNight: { value: variant === "night" ? 1.0 : 0.0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const targetMouse = new THREE.Vector2(0.62, 0.45);
    const startTime = performance.now() * 0.001;
    let visible = false;
    let contextLost = false;
    let rafId = 0;

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const render = () => {
      rafId = 0;
      if (!visible || contextLost) return;
      uniforms.uTime.value = performance.now() * 0.001 - startTime;
      uniforms.uMouse.value.lerp(targetMouse, 0.06);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (visible && !contextLost && rafId === 0) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      stopLoop();
      console.warn("[ArchitecturalShaderField] WebGL context lost.");
    };
    const onContextRestored = () => {
      contextLost = false;
      startLoop();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    const onPointerMove = (event: PointerEvent) => {
      if (!visible || event.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = 1.0 - (event.clientY - rect.top) / rect.height;
      targetMouse.set(
        Math.max(0, Math.min(1, nx)),
        Math.max(0, Math.min(1, ny)),
      );
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced, variant]);

  if (reduced) return null;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  );
}
