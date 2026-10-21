import * as THREE from 'three';

// Dusk clay palette: plum-slate shadows, dusty lavender mids, parchment
// highlights. Kept low in saturation so long scrolls don't tire the eyes.
export const PALETTE = ['#17161f', '#322e4a', '#5d577a', '#9a91ab', '#dacfb4'].map(c => new THREE.Color(c));

// Shared GLSL: 4x4 ordered dither + palette lookup. Dithering is computed in
// screen space so it stays locked to pixels while the camera moves.
export const DITHER_GLSL = /* glsl */ `
  float bayer4(vec2 p) {
    ivec2 i = ivec2(mod(p, 4.0));
    int idx = i.x + i.y * 4;
    int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
    return (float(m[idx]) + 0.5) / 16.0;
  }
  vec3 paletteLookup(float v, vec3 pal[5]) {
    float f = clamp(v, 0.0, 0.9999) * 5.0;
    int i = int(floor(f));
    return pal[i];
  }
`;

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 palette[5];
  uniform vec3 fogColor;
  uniform float fogNear;
  uniform float fogFar;
  uniform float pixelScale;
  uniform float keepColor;   // 0 = full palette, 1 = keep the image's own hues
  uniform float opacity;
  uniform float contrast;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  ${DITHER_GLSL}
  void main() {
    vec4 tex = texture2D(map, vUv);
    if (tex.a < 0.5) discard;
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    lum = (lum - 0.5) * contrast + 0.5;

    // Flat, high-contrast face shading: walls facing east/west read darker than
    // north/south ones, floors darker still, like the claymation corridors.
    vec3 n = normalize(vNormal);
    float face = 0.78 + 0.22 * abs(n.z) - 0.18 * abs(n.y);
    float dist = distance(cameraPosition, vWorldPos);
    float light = 1.0 - smoothstep(fogNear, fogFar, dist);

    vec2 pix = floor(gl_FragCoord.xy / pixelScale);
    float d = (bayer4(pix) - 0.5) * 0.06;
    float v = (lum * 1.05 + 0.15) * face * mix(0.34, 1.0, light) + d;

    vec3 clay = paletteLookup(v, palette);
    // Keep-color mode posterizes the source image instead of recoloring it.
    vec3 poster = floor(tex.rgb * 4.0 + d * 4.0 + 0.5) / 4.0 * mix(0.4, 1.0, light);
    vec3 col = mix(clay, poster, keepColor);
    col = mix(fogColor, col, mix(0.15, 1.0, light));
    gl_FragColor = vec4(col, opacity);
  }
`;

export interface ClayMaterialOptions {
  map: THREE.Texture;
  keepColor?: number;
  contrast?: number;
  transparent?: boolean;
}

export function createClayMaterial({ map, keepColor = 0, contrast = 1.15, transparent = false }: ClayMaterialOptions) {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: map },
      palette: { value: PALETTE },
      fogColor: { value: PALETTE[0] },
      fogNear: { value: 1.2 },
      fogFar: { value: 6.5 },
      pixelScale: { value: 1 },
      keepColor: { value: keepColor },
      opacity: { value: 1 },
      contrast: { value: contrast },
    },
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent,
    side: THREE.FrontSide,
  });
}
