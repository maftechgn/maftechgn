"use client";

import { useEffect, useRef } from "react";
import { shaders } from "./shaders";

type Props = { variant: keyof typeof shaders; className?: string };

export function Shape({ variant, className }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = host.current!;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, shaders[variant]));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uDark = gl.getUniformLocation(program, "uDark");
    box.appendChild(canvas);

    const root = document.documentElement;
    // Image fixe : mouvement réduit, économie de données ou petit écran.
    const still =
      matchMedia("(prefers-reduced-motion: reduce), (max-width: 767px)").matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    // Les formes floues n'ont pas besoin de la pleine résolution.
    const scale = variant === "flow" ? Math.min(devicePixelRatio, 1.5) : 0.6;

    let time = 7;
    let last = 0;
    let frame = 0;
    let visible = false;
    let drawnDark = -1;

    const draw = () => {
      const dark = root.getAttribute("data-theme") === "dark" || box.closest('[data-tone="dark"]') ? 1 : 0;
      drawnDark = dark;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uDark, dark);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const paused = root.getAttribute("data-motion") === "paused";
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (!paused) time += dt;
      const dark = root.getAttribute("data-theme") === "dark" ? 1 : 0;
      if (!paused || dark !== drawnDark) draw();
    };

    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !still) frame = requestAnimationFrame(loop);
    };

    const size = new ResizeObserver(() => {
      canvas.width = Math.max(1, Math.round(box.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(box.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    });
    size.observe(box);

    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    seen.observe(box);

    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [variant]);

  return <div ref={host} className={className} aria-hidden="true" />;
}
