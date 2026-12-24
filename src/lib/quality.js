export const TIERS = {
  low: { blades: 14000, flowers: 120, shadow: 1024, dpr: [1, 1.25] },
  medium: { blades: 27000, flowers: 260, shadow: 2048, dpr: [1, 1.25] },
  high: { blades: 80000, flowers: 420, shadow: 2048, dpr: [1, 1.75] },
};

/** Read the graphics chip once. Returns null when WebGL is not available. */
export function detectTier() {
  const forced = new URLSearchParams(location.search).get('quality');
  let gl;
  try {
    gl = document.createElement('canvas').getContext('webgl2');
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (TIERS[forced]) return forced;
  const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  if (phone || /swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low';
  if (/intel|uhd|iris|mali|adreno/i.test(gpu)) return 'medium';
  return 'high';
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
