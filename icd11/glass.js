/* Liquid-glass backdrop: a slow three.js shader of soft coloured light that the frosted
   panels blur over. Falls back to the CSS gradient when three.js is unavailable (e.g. offline). */
(function () {
  "use strict";
  const canvas = document.getElementById("glassCanvas");
  if (!canvas || !window.THREE) return;
  const THREE = window.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power" });
  } catch (e) {
    return; // no WebGL: keep the CSS fallback
  }
  document.documentElement.classList.add("has-glass");
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2) * 0.5); // it is blurred anyway; keep it cheap

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uBg: { value: new THREE.Color() },
    uC1: { value: new THREE.Color() },
    uC2: { value: new THREE.Color() },
    uC3: { value: new THREE.Color() },
    uC4: { value: new THREE.Color() },
    uDark: { value: 0 }
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: [
      "precision highp float;",
      "varying vec2 vUv;",
      "uniform float uTime; uniform vec2 uRes; uniform vec3 uBg, uC1, uC2, uC3, uC4; uniform float uDark;",
      "float blob(vec2 p, vec2 c, float r){ float d = length(p - c); return exp(-(d*d)/(r*r)); }",
      "void main(){",
      "  vec2 p = vUv; p.x *= uRes.x / uRes.y;",
      "  float a = uRes.x / uRes.y; float t = uTime * 0.06;",
      // gentle refraction-like warp so the light bends as if seen through thick glass
      "  vec2 w = p + 0.035 * vec2(sin(p.y*6.0 + t*3.0), cos(p.x*5.0 - t*2.0));",
      "  vec3 col = uBg;",
      "  col = mix(col, uC1, 0.85*blob(w, vec2(a*(0.20+0.12*sin(t*1.3)), 0.78+0.10*cos(t*1.1)), 0.42));",
      "  col = mix(col, uC2, 0.80*blob(w, vec2(a*(0.82+0.10*cos(t*0.9)), 0.70+0.12*sin(t*1.4)), 0.46));",
      "  col = mix(col, uC3, 0.75*blob(w, vec2(a*(0.55+0.18*sin(t*0.7)), 0.18+0.10*cos(t*1.2)), 0.50));",
      "  col = mix(col, uC4, 0.65*blob(w, vec2(a*(0.10+0.08*cos(t*1.7)), 0.20+0.12*sin(t*0.8)), 0.36));",
      // soft caustic highlights, stronger in light mode
      "  float c = sin((w.x+w.y)*18.0 + t*6.0) * sin((w.x-w.y)*14.0 - t*4.0);",
      "  col += (1.0 - uDark*0.7) * 0.035 * smoothstep(0.6, 1.0, c);",
      "  gl_FragColor = vec4(col, 1.0);",
      "}"
    ].join("\n")
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    const get = (n) => cs.getPropertyValue(n).trim() || "#888";
    uniforms.uBg.value.set(get("--bg"));
    uniforms.uC1.value.set(get("--orb1"));
    uniforms.uC2.value.set(get("--orb2"));
    uniforms.uC3.value.set(get("--orb3"));
    uniforms.uC4.value.set(get("--orb4"));
    const bg = uniforms.uBg.value;
    uniforms.uDark.value = bg.r + bg.g + bg.b < 1.2 ? 1 : 0;
  }
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  }
  readColors();
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("themechange", () => { readColors(); draw(); });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { readColors(); draw(); });

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  function draw() { renderer.render(scene, camera); }
  let last = 0;
  const start = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || still.matches || now - last < 33) return; // ~30 fps is plenty for drifting light
    last = now;
    uniforms.uTime.value = (now - start) / 1000;
    draw();
  }
  draw();
  requestAnimationFrame(loop);
})();
