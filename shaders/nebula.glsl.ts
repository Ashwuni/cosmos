export const nebulaVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  uniform float uTime;

  void main() {
    vUv = uv;
    vPosition = position;
    vec3 pos = position;
    pos.z += sin(pos.x * 2.0 + uTime * 0.3) * 0.05;
    pos.z += cos(pos.y * 1.5 + uTime * 0.2) * 0.05;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const nebulaFragmentShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  uniform float uIntensity;

  vec3 hash3(vec2 p) {
    vec3 q = vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)));
    return fract(sin(q) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(dot(hash3(i + vec2(0,0)).xy, f - vec2(0,0)),
          dot(hash3(i + vec2(1,0)).xy, f - vec2(1,0)), u.x),
      mix(dot(hash3(i + vec2(0,1)).xy, f - vec2(0,1)),
          dot(hash3(i + vec2(1,1)).xy, f - vec2(1,1)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.0 + shift;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv * 3.0;
    float t = uTime * 0.05;

    vec2 q = vec2(fbm(uv + vec2(0.0, 0.0)), fbm(uv + vec2(5.2, 1.3)));
    vec2 r = vec2(fbm(uv + 4.0 * q + vec2(1.7, 9.2) + 0.15 * t), fbm(uv + 4.0 * q + vec2(8.3, 2.8) + 0.126 * t));
    float f = fbm(uv + 4.0 * r);

    vec3 color = mix(uColor1, uColor2, clamp(f * f * 4.0, 0.0, 1.0));
    color = mix(color, uColor3, clamp(length(q), 0.0, 1.0));
    color = mix(color, uColor1 * 1.5, clamp(length(r.x), 0.0, 1.0));

    float alpha = (f * f + 0.2 * f) * uIntensity;
    alpha = clamp(alpha, 0.0, 0.9);

    gl_FragColor = vec4(color, alpha);
  }
`

export const starfieldVertexShader = `
  attribute float aSize;
  attribute float aBrightness;
  varying float vBrightness;
  uniform float uTime;

  void main() {
    vBrightness = aBrightness;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const starfieldFragmentShader = `
  varying float vBrightness;
  uniform float uTime;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float glow = exp(-dist * 6.0);
    float twinkle = 0.8 + 0.2 * sin(uTime * 2.0 + vBrightness * 100.0);

    vec3 color = mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.95, 0.8), vBrightness);
    float alpha = glow * twinkle * vBrightness;

    gl_FragColor = vec4(color, alpha);
  }
`

export const auroraVertexShader = `
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(pos.x * 3.0 + uTime) * 0.1;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const auroraFragmentShader = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;

  void main() {
    float band = sin(vUv.x * 8.0 + uTime * 0.5) * 0.5 + 0.5;
    float fade = sin(vUv.y * 3.14159);
    vec3 green = vec3(0.0, 1.0, 0.4);
    vec3 purple = vec3(0.6, 0.0, 1.0);
    vec3 color = mix(green, purple, band);
    float alpha = fade * band * uIntensity * 0.6;
    gl_FragColor = vec4(color, alpha);
  }
`

export const terrainVertexShader = `
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormal;
  uniform float uTime;
  uniform float uAmplitude;

  // Simple noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), u.x),
               mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float h = 0.0;
    float a = 0.5;
    for (int i = 0; i < 6; i++) { h += a * noise(p); p *= 2.1; a *= 0.5; }
    return h;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float elevation = fbm(pos.xz * 0.3 + uTime * 0.01) * uAmplitude;
    pos.y += elevation;
    vElevation = elevation;
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const terrainFragmentShader = `
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormal;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  uniform float uTime;

  void main() {
    float t = clamp(vElevation * 2.0, 0.0, 1.0);
    vec3 color = mix(uColor1, uColor2, t);
    color = mix(color, uColor3, smoothstep(0.6, 1.0, t));
    vec3 light = normalize(vec3(1.0, 2.0, 1.0));
    float diff = max(dot(vNormal, light), 0.2);
    color *= diff;
    gl_FragColor = vec4(color, 1.0);
  }
`

export const waterVertexShader = `
  varying vec2 vUv;
  varying float vHeight;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(pos.x * 3.0 + uTime) * 0.05 + cos(pos.z * 2.0 + uTime * 1.3) * 0.05;
    vHeight = pos.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const waterFragmentShader = `
  varying vec2 vUv;
  varying float vHeight;
  uniform vec3 uColor;
  uniform float uTime;

  void main() {
    vec3 color = uColor + 0.1 * sin(vHeight * 20.0 + uTime);
    float alpha = 0.75 + 0.1 * sin(vUv.x * 10.0 + uTime);
    gl_FragColor = vec4(color, alpha);
  }
`
