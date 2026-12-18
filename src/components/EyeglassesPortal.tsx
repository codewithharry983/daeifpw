import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { useAccessibility } from '../context/AccessibilityContext';

interface EyeglassesPortalProps {
  onEnterComplete: () => void;
  campusImageUrl?: string;
}

/**
 * Builds the 2D cross-section path for one lens opening matching the
 * glossy black wayfarer eyeglasses reference image (right eye if sign = +1,
 * left eye if sign = -1).
 */
function createLensContourPoints(sign: 1 | -1): THREE.Vector2[] {
  // Refined sculpted round-panto optical contour with lifted outer brow
  const raw: [number, number][] = [
    [0.22, 0.28],   // nasal upper bridge
    [0.36, 0.49],   // inner brow shoulder
    [0.74, 0.60],   // brow apex inner
    [1.24, 0.59],   // brow apex outer
    [1.64, 0.45],   // outer lug curve
    [1.76, 0.14],   // outer rim upper
    [1.70, -0.26],  // outer rim lower
    [1.42, -0.62],  // lower sweep outer
    [0.98, -0.74],  // bottom center
    [0.54, -0.66],  // lower sweep inner
    [0.30, -0.36],  // nasal lower curve
    [0.21, -0.02],  // nasal wall
  ];
  const ordered = sign === 1 ? raw : [...raw].reverse().map(([x, y]): [number, number] => [-x, y]);
  return ordered.map(([x, y]) => new THREE.Vector2(x, y));
}

function addSplinePath(target: THREE.Path, pts: THREE.Vector2[]) {
  const curve = new THREE.CatmullRomCurve3(
    pts.map((p) => new THREE.Vector3(p.x, p.y, 0)),
    true,
    'catmullrom',
    0.45
  );
  const sampled = curve.getPoints(64);
  target.moveTo(sampled[0].x, sampled[0].y);
  for (let i = 1; i < sampled.length; i++) {
    target.lineTo(sampled[i].x, sampled[i].y);
  }
  target.closePath();
}

function createFrontFrameShape(): {
  frameShape: THREE.Shape;
  rightLensShape: THREE.Shape;
  leftLensShape: THREE.Shape;
} {
  // Slimmer, sculpted architectural titanium + obsidian rim silhouette
  const outerOutline: [number, number][] = [
    [0.0, 0.42],
    [0.19, 0.44],
    [0.48, 0.62],
    [1.02, 0.70],
    [1.58, 0.66],
    [1.94, 0.54],
    [2.02, 0.43],
    [1.94, 0.26],
    [1.86, 0.14],
    [1.80, -0.32],
    [1.52, -0.72],
    [0.98, -0.85],
    [0.46, -0.76],
    [0.20, -0.42],
    [0.12, 0.02],
    [0.10, 0.25],
    [0.0, 0.28],
    [-0.10, 0.25],
    [-0.12, 0.02],
    [-0.20, -0.42],
    [-0.46, -0.76],
    [-0.98, -0.85],
    [-1.52, -0.72],
    [-1.80, -0.32],
    [-1.86, 0.14],
    [-1.94, 0.26],
    [-2.02, 0.43],
    [-1.94, 0.54],
    [-1.58, 0.66],
    [-1.02, 0.70],
    [-0.48, 0.62],
    [-0.19, 0.44],
  ];

  const frameShape = new THREE.Shape();
  const outerCurve = new THREE.CatmullRomCurve3(
    outerOutline.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    true,
    'catmullrom',
    0.42
  );
  const outerSampled = outerCurve.getPoints(160);
  frameShape.moveTo(outerSampled[0].x, outerSampled[0].y);
  for (let i = 1; i < outerSampled.length; i++) {
    frameShape.lineTo(outerSampled[i].x, outerSampled[i].y);
  }
  frameShape.closePath();

  const rightHole = new THREE.Path();
  const rightPts = createLensContourPoints(1);
  addSplinePath(rightHole, rightPts);
  frameShape.holes.push(rightHole);

  const leftHole = new THREE.Path();
  const leftPts = createLensContourPoints(-1);
  addSplinePath(leftHole, leftPts);
  frameShape.holes.push(leftHole);

  const rightLensShape = new THREE.Shape();
  addSplinePath(rightLensShape, rightPts);

  const leftLensShape = new THREE.Shape();
  addSplinePath(leftLensShape, leftPts);

  return { frameShape, rightLensShape, leftLensShape };
}

function createTempleMesh(
  side: 1 | -1,
  material: THREE.Material
): THREE.Mesh {
  // Slim tapered titanium-core temple arm angled gently behind the frame
  const armShape = new THREE.Shape();
  armShape.moveTo(0.0, 0.075);
  armShape.lineTo(1.15, 0.055);
  armShape.bezierCurveTo(1.65, 0.04, 1.98, -0.05, 2.28, -0.34);
  armShape.bezierCurveTo(2.40, -0.45, 2.46, -0.56, 2.38, -0.62);
  armShape.bezierCurveTo(2.29, -0.65, 2.18, -0.55, 2.04, -0.40);
  armShape.bezierCurveTo(1.76, -0.13, 1.46, -0.04, 0.90, -0.04);
  armShape.lineTo(0.0, -0.055);
  armShape.closePath();

  const geom = new THREE.ExtrudeGeometry(armShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geom.rotateY(Math.PI / 2);
  geom.translate(-0.02, 0, 0);

  const mesh = new THREE.Mesh(geom, material);
  mesh.position.set(side * 1.90, 0.41, -0.03);
  mesh.rotation.y = side * -0.065;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const PORTAL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uCampusTex;
  uniform float uHasCampus;
  uniform float uPortalOpen;
  uniform float uRefract;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uImageRes;
  uniform vec2 uParallax;

  varying vec2 vUv;

  vec2 coverUv(vec2 screenUv, vec2 res, vec2 imgRes) {
    float screenAsp = res.x / max(res.y, 1.0);
    float imgAsp = imgRes.x / max(imgRes.y, 1.0);
    vec2 s = vec2(1.0);
    if (screenAsp > imgAsp) {
      s.y = imgAsp / screenAsp;
    } else {
      s.x = screenAsp / imgAsp;
    }
    return (screenUv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(centered.x * aspect, centered.y);
    float dist = length(p);

    // Fluid refractive warp along the circular lens gateway boundary
    float angle = atan(p.y, p.x);
    float wave = sin(angle * 5.0 + uTime * 1.8) * 0.005 * uRefract
               + cos(angle * 3.0 - uTime * 1.4) * 0.004 * uRefract;
    float d = dist + wave;

    // Expanding circular aperture radius (from bridge focus -> beyond viewport corner)
    float radius = mix(0.0, 1.62, uPortalOpen);
    float feather = mix(0.06, 0.22, uPortalOpen * (1.0 - uPortalOpen * 0.45));
    float mask = 1.0 - smoothstep(radius - feather, radius + 0.02, d);

    // Subtle optical magnification without harsh rainbow color splitting
    float edgeBand = exp(-pow((d - radius) / 0.08, 2.0)) * uRefract;
    vec2 radialDir = dist > 0.0001 ? p / dist : vec2(0.0);

    float normD = clamp(dist / max(radius, 0.001), 0.0, 1.0);
    float bulge = sin(normD * 3.14159265) * 0.038 * uRefract;
    vec2 parallaxOffset = uParallax * (0.014 * (1.0 - 0.35 * uRefract));

    // Match CampusPortalReveal's 1.06 scale so portal hands off pixel-for-pixel cleanly
    vec2 screenTargetUv = (vUv - radialDir * bulge + parallaxOffset - 0.5) / 1.06 + 0.5;
    vec2 baseUv = coverUv(screenTargetUv, uResolution, uImageRes);

    // Silky 13-tap two-ring Gaussian optical blur matching CampusPortalReveal's soft blur (zero stepped ghosting)
    float blurR = mix(0.010, 0.0048, smoothstep(0.25, 1.0, uPortalOpen));
    float aspBlur = uResolution.x / max(uResolution.y, 1.0);
    vec3 campusColor = vec3(0.0627, 0.0941, 0.1569);
    if (uHasCampus > 0.5) {
      vec3 acc = texture2D(uCampusTex, clamp(baseUv, 0.001, 0.999)).rgb * 0.16;
      // Inner soft Gaussian ring (0.45 * blurR)
      vec2 ix = vec2(blurR * 0.45, 0.0);
      vec2 iy = vec2(0.0, blurR * 0.45 * aspBlur);
      acc += texture2D(uCampusTex, clamp(baseUv + ix, 0.001, 0.999)).rgb * 0.09;
      acc += texture2D(uCampusTex, clamp(baseUv - ix, 0.001, 0.999)).rgb * 0.09;
      acc += texture2D(uCampusTex, clamp(baseUv + iy, 0.001, 0.999)).rgb * 0.09;
      acc += texture2D(uCampusTex, clamp(baseUv - iy, 0.001, 0.999)).rgb * 0.09;
      // Outer soft bokeh ring (1.0 * blurR across 8 compass/diagonal directions)
      vec2 ox = vec2(blurR, 0.0);
      vec2 oy = vec2(0.0, blurR * aspBlur);
      vec2 od1 = vec2(blurR * 0.707, blurR * 0.707 * aspBlur);
      vec2 od2 = vec2(-blurR * 0.707, blurR * 0.707 * aspBlur);
      acc += texture2D(uCampusTex, clamp(baseUv + ox, 0.001, 0.999)).rgb * 0.06;
      acc += texture2D(uCampusTex, clamp(baseUv - ox, 0.001, 0.999)).rgb * 0.06;
      acc += texture2D(uCampusTex, clamp(baseUv + oy, 0.001, 0.999)).rgb * 0.06;
      acc += texture2D(uCampusTex, clamp(baseUv - oy, 0.001, 0.999)).rgb * 0.06;
      acc += texture2D(uCampusTex, clamp(baseUv + od1, 0.001, 0.999)).rgb * 0.06;
      acc += texture2D(uCampusTex, clamp(baseUv - od1, 0.001, 0.999)).rgb * 0.06;
      acc += texture2D(uCampusTex, clamp(baseUv + od2, 0.001, 0.999)).rgb * 0.06;
      acc += texture2D(uCampusTex, clamp(baseUv - od2, 0.001, 0.999)).rgb * 0.06;

      // Exact dark navy #101828 two-pass radial + linear overlay matching CampusPortalReveal CSS 1:1
      vec3 darkNavy = vec3(0.0627, 0.0941, 0.1569);
      vec3 graded = acc * 0.86;
      float rDist = length((vUv - 0.5) * vec2(1.414, 1.414));
      float radA = mix(0.16, 0.70, clamp(rDist, 0.0, 1.0));
      vec3 colRad = mix(graded, darkNavy, radA);
      float linT = 1.0 - vUv.y;
      float linA = linT < 0.48
        ? mix(0.70, 0.36, linT / 0.48)
        : mix(0.36, 0.84, (linT - 0.48) / 0.52);
      campusColor = mix(colRad, darkNavy, linA);
    }

    // Refined deep cobalt & warm champagne lens caustic ring along the opening aperture
    float rimCore = exp(-pow((d - radius) / 0.022, 2.0));
    float rimHalo = exp(-pow((d - radius) / 0.095, 2.0));
    vec3 ringTint = mix(vec3(0.22, 0.74, 0.97), vec3(0.95, 0.76, 0.38), 0.45 + 0.45 * sin(angle * 2.0 + uTime));

    float ringVis = clamp(uPortalOpen * 3.2, 0.0, 1.0) * (1.0 - smoothstep(0.75, 1.0, uPortalOpen));
    vec3 col = campusColor;
    col += ringTint * (rimCore * 0.42 + rimHalo * 0.22 + edgeBand * 0.18) * ringVis;

    // Gentle hover preview glow at exact bridge center before click
    float hoverSpot = exp(-pow(dist / 0.14, 2.0)) * uHover * (1.0 - uPortalOpen);
    col += vec3(0.35, 0.65, 0.98) * hoverSpot * 0.26;

    float alpha = clamp(max(mask, hoverSpot * 0.32 + (rimHalo * 0.42 * ringVis)), 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const LENS_GLASS_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vLocal;
  void main() {
    vLocal = position.xy;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LENS_GLASS_FRAGMENT_SHADER = /* glsl */ `
  uniform float uHover;
  uniform float uRefract;
  uniform float uFade;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vLocal;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

    // Crisp angled studio reflection streaks sliding gently across each lens
    float sweepCoord = vLocal.x * 0.55 + vLocal.y * 0.85;
    float sheenA = exp(-pow((sweepCoord - 0.18 - sin(uTime * 0.65) * 0.14) / 0.16, 2.0));
    float sheenB = exp(-pow((sweepCoord + 0.52 - cos(uTime * 0.5) * 0.09) / 0.07, 2.0));

    // Anti-reflective teal/amber coating glint matching realistic prescription optics
    vec3 arTint = mix(vec3(0.55, 0.78, 0.98), vec3(0.96, 0.78, 0.42), uHover * 0.65 + uRefract * 0.35);
    vec3 glass = vec3(0.86, 0.92, 0.98) * (sheenA * 0.22 + sheenB * 0.15)
               + arTint * (fresnel * 0.46 + uHover * 0.14);

    // Subtle refraction wave brightens during travel
    float ripple = sin(length(vLocal) * 12.0 - uTime * 4.5) * 0.5 + 0.5;
    glass += vec3(0.75, 0.9, 1.0) * ripple * uRefract * 0.28;

    float alpha = (0.10 + fresnel * 0.24 + sheenA * 0.14 + uHover * 0.09 + uRefract * 0.22) * uFade;
    gl_FragColor = vec4(glass, clamp(alpha, 0.0, 0.72));
  }
`;

export function EyeglassesPortal({
  onEnterComplete,
  campusImageUrl = '/assets/accessibility-workspace.jpg',
}: EyeglassesPortalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isMotionDisabled } = useAccessibility();
  const isMotionDisabledRef = useRef(isMotionDisabled);
  isMotionDisabledRef.current = isMotionDisabled;

  const [isHovered, setIsHovered] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'transitioning' | 'entered'>('idle');
  const [announcement, setAnnouncement] = useState(
    '3D eyeglasses portal ready. Focus or click the center bridge to enter Cambridge Institute of Technology North Campus.'
  );
  const triggerPortalRef = useRef<(() => void) | null>(null);
  const bridgeHoverSyncRef = useRef<((hover: boolean) => void) | null>(null);

  useEffect(() => {
    const mountEl = containerRef.current;
    if (!mountEl) return;

    const width = mountEl.clientWidth || window.innerWidth;
    const height = mountEl.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070d);
    scene.fog = new THREE.FogExp2(0x05070d, 0.032);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 80);
    // Responsive hero distance so thick eyeglasses fit cleanly on 320px phones and 1920px screens
    const baseCameraZ = width < 640 ? 6.8 : width < 1024 ? 5.8 : 5.15;
    camera.position.set(0, 0.05, baseCameraZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountEl.appendChild(renderer.domElement);

    // Studio IBL environment for glossy black acetate reflections & metallic silver temple pins
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.035);
    scene.environment = envTarget.texture;

    // Dramatic dark cinematic lighting setup
    const ambient = new THREE.AmbientLight(0xdbe6ff, 0.52);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight(0xfff4e0, 52, 24, Math.PI / 5, 0.65, 1.4);
    keyLight.position.set(2.8, 4.4, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const coolRimLight = new THREE.DirectionalLight(0x88b4ff, 2.2);
    coolRimLight.position.set(-4.5, 2.6, -2.5);
    scene.add(coolRimLight);

    const warmRimLight = new THREE.DirectionalLight(0xf6be5c, 1.35);
    warmRimLight.position.set(4.2, -1.8, -1.8);
    scene.add(warmRimLight);

    const bridgePointLight = new THREE.PointLight(0x8ab8ff, 0.0, 4.0, 2.0);
    bridgePointLight.position.set(0, 0.25, 0.65);
    scene.add(bridgePointLight);

    // Soft studio shadow plane below floating spectacles
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 512;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(256, 128, 12, 256, 128, 220);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 512, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 2.8),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, -1.28, -0.3);
    scene.add(floorShadow);

    // Atmospheric ambient dust motes around the hero eyewear
    const particleCount = 90;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 9.5;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.5 - 0.6;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xbcd0f0,
      size: 0.032,
      transparent: true,
      opacity: 0.35,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // =========================================================================
    // 3D SPECTACLES MODEL (Midnight Sapphire Acetate + Brushed Champagne Titanium)
    // =========================================================================
    const spectaclesGroup = new THREE.Group();
    scene.add(spectaclesGroup);

    const blackAcetateMat = new THREE.MeshPhysicalMaterial({
      color: 0x12213d,
      roughness: 0.1,
      metalness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.54,
      reflectivity: 0.98,
      envMapIntensity: 2.05,
    });

    const titaniumGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe7c582,
      metalness: 0.94,
      roughness: 0.16,
      envMapIntensity: 2.3,
    });

    const silverMetalMat = new THREE.MeshStandardMaterial({
      color: 0xeef3fa,
      metalness: 0.96,
      roughness: 0.14,
      envMapIntensity: 2.2,
    });

    const nosePadMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.65,
    });

    const { frameShape, rightLensShape, leftLensShape } = createFrontFrameShape();

    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.095,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.016,
      bevelSegments: 5,
      curveSegments: 48,
    });
    frameGeo.translate(0, 0, -0.0475);
    const frameMesh = new THREE.Mesh(frameGeo, blackAcetateMat);
    frameMesh.castShadow = true;
    frameMesh.receiveShadow = true;
    spectaclesGroup.add(frameMesh);

    // Sculpted upper metallic brow-bar spanning across bridge shoulders
    const browBarGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.72, 20);
    browBarGeo.rotateZ(Math.PI / 2);
    const browBar = new THREE.Mesh(browBarGeo, titaniumGoldMat);
    browBar.position.set(0, 0.50, 0.035);
    spectaclesGroup.add(browBar);

    // Brushed champagne-titanium hinge plaques
    const rivetGeo = new THREE.BoxGeometry(0.18, 0.038, 0.024);
    const leftRivet = new THREE.Mesh(rivetGeo, titaniumGoldMat);
    leftRivet.position.set(-1.86, 0.42, 0.068);
    spectaclesGroup.add(leftRivet);

    const rightRivet = new THREE.Mesh(rivetGeo, titaniumGoldMat);
    rightRivet.position.set(1.86, 0.42, 0.068);
    spectaclesGroup.add(rightRivet);

    // Translucent teardrop nose pads
    const padGeo = new THREE.BoxGeometry(0.045, 0.22, 0.09);
    const leftPad = new THREE.Mesh(padGeo, nosePadMat);
    leftPad.position.set(-0.20, 0.03, -0.075);
    leftPad.rotation.z = -0.24;
    spectaclesGroup.add(leftPad);

    const rightPad = new THREE.Mesh(padGeo, nosePadMat);
    rightPad.position.set(0.20, 0.03, -0.075);
    rightPad.rotation.z = 0.24;
    spectaclesGroup.add(rightPad);

    // Slender brushed silver temples
    const leftTemple = createTempleMesh(-1, silverMetalMat);
    const rightTemple = createTempleMesh(1, silverMetalMat);
    spectaclesGroup.add(leftTemple, rightTemple);

    // Dual optical glass lens shaders (realistic coating + reflection)
    const lensUniforms = {
      uHover: { value: 0 },
      uRefract: { value: 0 },
      uFade: { value: 1 },
      uTime: { value: 0 },
    };
    const lensMat = new THREE.ShaderMaterial({
      uniforms: lensUniforms,
      vertexShader: LENS_GLASS_VERTEX_SHADER,
      fragmentShader: LENS_GLASS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const rightLensGeo = new THREE.ShapeGeometry(rightLensShape, 36);
    const leftLensGeo = new THREE.ShapeGeometry(leftLensShape, 36);

    const rightLens = new THREE.Mesh(rightLensGeo, lensMat);
    rightLens.position.z = 0.015;
    const leftLens = new THREE.Mesh(leftLensGeo, lensMat);
    leftLens.position.z = 0.015;
    spectaclesGroup.add(rightLens, leftLens);

    // Subtle 3D glowing ring around the center bridge hotspot
    const haloRingGeo = new THREE.RingGeometry(0.18, 0.23, 64);
    const haloRingMat = new THREE.MeshBasicMaterial({
      color: 0xf5b942,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bridgeHaloRing = new THREE.Mesh(haloRingGeo, haloRingMat);
    bridgeHaloRing.position.set(0, 0.20, 0.11);
    spectaclesGroup.add(bridgeHaloRing);

    const outerPulseRingGeo = new THREE.RingGeometry(0.28, 0.295, 64);
    const outerPulseMat = new THREE.MeshBasicMaterial({
      color: 0x99c2ff,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const outerPulseRing = new THREE.Mesh(outerPulseRingGeo, outerPulseMat);
    outerPulseRing.position.set(0, 0.20, 0.115);
    spectaclesGroup.add(outerPulseRing);

    // Invisible interactive raycaster hotspot centered on the spectacles bridge
    const hotspotGeo = new THREE.SphereGeometry(0.42, 20, 20);
    const hotspotMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const bridgeHotspot = new THREE.Mesh(hotspotGeo, hotspotMat);
    bridgeHotspot.position.set(0, 0.22, 0.10);
    bridgeHotspot.name = 'bridge-hotspot';
    spectaclesGroup.add(bridgeHotspot);

    // =========================================================================
    // PORTAL LENS + CAMPUS REVEAL SHADER (Screen-space aligned world portal)
    // =========================================================================
    const campusTexLoader = new THREE.TextureLoader();
    const portalUniforms = {
      uCampusTex: { value: null as THREE.Texture | null },
      uHasCampus: { value: 0 },
      uPortalOpen: { value: 0 },
      uRefract: { value: 0 },
      uHover: { value: 0 },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uImageRes: { value: new THREE.Vector2(1600, 900) },
      uParallax: { value: new THREE.Vector2(0, 0) },
    };

    campusTexLoader.load(campusImageUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      portalUniforms.uCampusTex.value = tex;
      portalUniforms.uHasCampus.value = 1;
      if (tex.image?.width && tex.image?.height) {
        portalUniforms.uImageRes.value.set(tex.image.width, tex.image.height);
      }
    });

    // Attach portal plane directly to camera at z = -0.35 so during lens travel
    // the campus aperture opens smoothly behind the spectacles rim until the
    // rim passes the camera, then expands seamlessly across the full viewport.
    const portalMat = new THREE.ShaderMaterial({
      uniforms: portalUniforms,
      vertexShader: PORTAL_VERTEX_SHADER,
      fragmentShader: PORTAL_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), portalMat);
    portalPlane.renderOrder = 2;
    camera.add(portalPlane);
    scene.add(camera);

    const syncPortalPlaneSize = () => {
      const dist = 0.65;
      const vHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
      const vWidth = vHeight * camera.aspect;
      portalPlane.position.set(0, 0, -dist);
      portalPlane.scale.set(vWidth * 0.52, vHeight * 0.52, 1);
    };
    syncPortalPlaneSize();

    // =========================================================================
    // POINTER RAYCASTING + IDLE PARALLAX + PORTAL GSAP TIMELINE
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const targetParallax = new THREE.Vector2(0, 0);
    const currentParallax = new THREE.Vector2(0, 0);

    let localHovered = false;
    let locked = false;
    let lastFrameTime = performance.now();
    let rafId = 0;

    const animState = {
      hoverMix: 0,
      scaleMix: 1,
      camZ: baseCameraZ,
      camY: 0.05,
      fovMix: 38,
      rotLock: 0, // 0 = idle floating rotation, 1 = aligned straight for entry
      glassesAlpha: 1,
    };

    const setHoverState = (next: boolean) => {
      if (locked || next === localHovered) return;
      localHovered = next;
      setIsHovered(next);
      mountEl.style.cursor = next ? 'pointer' : 'default';

      gsap.to(animState, {
        hoverMix: next ? 1 : 0,
        scaleMix: next ? 1.055 : 1,
        duration: isMotionDisabledRef.current ? 0.15 : 0.42,
        ease: 'power2.out',
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = mountEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      targetParallax.set(nx, ny);

      if (locked) return;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(bridgeHotspot, false);
      setHoverState(hits.length > 0);
    };

    const launchPortalTransition = () => {
      if (locked) return;
      locked = true;
      localHovered = false;
      mountEl.style.cursor = 'default';
      setIsHovered(false);
      setPhase('transitioning');
      setAnnouncement('Entering Cambridge Institute of Technology North Campus through the spectacles portal.');

      const fast = isMotionDisabledRef.current;
      const tScale = fast ? 0.42 : 1;

      const tl = gsap.timeline({
        onComplete: () => {
          setPhase('entered');
          onEnterComplete();
        },
      });

      // Unified, uninterrupted camera glide right through the spectacles center bridge
      tl.to(
        animState,
        {
          camZ: -2.8,
          camY: 0.0,
          fovMix: fast ? 39 : 45,
          duration: 2.75 * tScale,
          ease: 'power3.inOut',
        },
        0
      );

      // Gentle lock-to-center alignment & subtle forward scale breath
      tl.to(
        animState,
        {
          rotLock: 1,
          hoverMix: 1,
          scaleMix: 1.38,
          duration: 1.75 * tScale,
          ease: 'power3.out',
        },
        0
      );

      // Continuous fluid expansion of the circular refractive portal aperture
      tl.to(
        portalUniforms.uPortalOpen,
        {
          value: 1.0,
          duration: 2.25 * tScale,
          ease: 'power2.inOut',
        },
        0.38 * tScale
      );

      // Smooth optical glass refraction pulse peaking mid-flight then relaxing cleanly to clarity
      tl.to(
        portalUniforms.uRefract,
        {
          value: fast ? 0.14 : 0.58,
          duration: 0.95 * tScale,
          ease: 'sine.inOut',
        },
        0.35 * tScale
      ).to(
        portalUniforms.uRefract,
        {
          value: 0,
          duration: 1.2 * tScale,
          ease: 'sine.out',
        },
        1.35 * tScale
      );

      // Dissolve outer physical glass glare naturally as camera passes the lens plane
      tl.to(
        lensUniforms.uFade,
        {
          value: 0,
          duration: 0.85 * tScale,
          ease: 'sine.inOut',
        },
        1.1 * tScale
      );
    };

    triggerPortalRef.current = launchPortalTransition;
    bridgeHoverSyncRef.current = setHoverState;

    const handleClick = (e: MouseEvent) => {
      if (locked) return;
      const rect = mountEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(bridgeHotspot, false);
      if (hits.length > 0) {
        launchPortalTransition();
      }
    };

    const handlePointerLeave = () => {
      targetParallax.set(0, 0);
      setHoverState(false);
    };

    const handleResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth || window.innerWidth;
      const h = mountEl.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      portalUniforms.uResolution.value.set(w, h);
      syncPortalPlaneSize();

      if (!locked) {
        const nextBaseZ = w < 640 ? 6.8 : w < 1024 ? 5.8 : 5.15;
        animState.camZ = nextBaseZ;
      }
    };

    mountEl.addEventListener('pointermove', handlePointerMove);
    mountEl.addEventListener('pointerleave', handlePointerLeave);
    mountEl.addEventListener('click', handleClick);
    window.addEventListener('resize', handleResize);

    // =========================================================================
    // RENDER LOOP
    // =========================================================================
    const startClock = performance.now();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;
      const elapsed = (now - startClock) * 0.001;
      const quiet = isMotionDisabledRef.current;

      // Frame-rate independent exponential smoothing for 60Hz/120Hz/144Hz fluidity
      const damp = 1 - Math.exp(-(quiet ? 12 : 6.5) * dt);
      currentParallax.lerp(targetParallax, damp);
      portalUniforms.uTime.value = elapsed;
      portalUniforms.uHover.value = animState.hoverMix;
      portalUniforms.uParallax.value.set(
        currentParallax.x * (1 - animState.rotLock),
        currentParallax.y * (1 - animState.rotLock)
      );

      lensUniforms.uTime.value = elapsed;
      lensUniforms.uHover.value = animState.hoverMix;
      lensUniforms.uRefract.value = portalUniforms.uRefract.value;

      // Floating + gentle 3D rotation when idle, smoothly aligned when entering
      const idleFactor = 1 - animState.rotLock;
      const floatY = quiet ? 0 : Math.sin(elapsed * 1.15) * 0.055 * idleFactor;
      const idleRotY = (quiet ? 0 : Math.sin(elapsed * 0.55) * 0.16) * idleFactor;
      const idleRotX = (quiet ? 0 : Math.cos(elapsed * 0.42) * 0.055) * idleFactor;
      const mouseRotY = currentParallax.x * 0.14 * idleFactor;
      const mouseRotX = -currentParallax.y * 0.09 * idleFactor;

      spectaclesGroup.position.set(0, floatY, 0);
      spectaclesGroup.rotation.set(idleRotX + mouseRotX, idleRotY + mouseRotY, 0);
      spectaclesGroup.scale.setScalar(animState.scaleMix);

      // Keep frame behind/around camera naturally and glide FOV for smooth warp feel
      if (Math.abs(camera.fov - animState.fovMix) > 0.02) {
        camera.fov = animState.fovMix;
        camera.updateProjectionMatrix();
        syncPortalPlaneSize();
      }
      camera.position.set(
        currentParallax.x * 0.14 * idleFactor,
        animState.camY + currentParallax.y * 0.08 * idleFactor,
        animState.camZ
      );
      camera.lookAt(0, animState.camY * 0.4, -4.0);

      // Glowing hotspot reticle feedback around the center bridge
      const pulse = quiet ? 1 : 0.92 + Math.sin(elapsed * 3.8) * 0.08;
      haloRingMat.opacity = animState.hoverMix * 0.72 * idleFactor;
      bridgeHaloRing.scale.setScalar(pulse * (0.94 + animState.hoverMix * 0.14));
      outerPulseMat.opacity = animState.hoverMix * 0.42 * idleFactor;
      outerPulseRing.scale.setScalar(1.0 + animState.hoverMix * 0.25 + (quiet ? 0 : Math.sin(elapsed * 2.4) * 0.06));
      bridgePointLight.intensity = animState.hoverMix * 1.85 * idleFactor;

      // Ambient particles gently drift
      if (!quiet) {
        particles.rotation.y = elapsed * 0.03;
      }

      // Render order: portal aperture draws behind spectacles rims when z > 0, and smoothly covers viewport when z < 0.15
      portalPlane.renderOrder = animState.camZ > 0.15 ? -1 : 10;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      mountEl.removeEventListener('pointermove', handlePointerMove);
      mountEl.removeEventListener('pointerleave', handlePointerLeave);
      mountEl.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      gsap.killTweensOf(animState);
      gsap.killTweensOf(portalUniforms.uPortalOpen);
      gsap.killTweensOf(portalUniforms.uRefract);
      gsap.killTweensOf(lensUniforms.uFade);
      pmrem.dispose();
      envTarget.dispose();
      frameGeo.dispose();
      browBarGeo.dispose();
      rivetGeo.dispose();
      padGeo.dispose();
      rightLensGeo.dispose();
      leftLensGeo.dispose();
      haloRingGeo.dispose();
      outerPulseRingGeo.dispose();
      hotspotGeo.dispose();
      particleGeo.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [campusImageUrl, onEnterComplete]);

  return (
    <section
      aria-label="Interactive 3D eyeglasses gateway to Cambridge Institute of Technology North Campus"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#05070d] select-none"
    >
      {/* WebGL Three.js Eyeglasses & Refractive Portal Canvas */}
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Ambient radial vignette framing the dark cinematic stage */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 32%, rgba(5, 7, 13, 0.72) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top minimal institutional eyebrow */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-6 z-20 flex justify-center px-4 transition-opacity duration-500 ${
          phase === 'idle' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <p className="rounded-full border border-white/15 bg-[#0b1220]/70 px-4 py-1.5 text-center font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#dfe7e0] backdrop-blur-md">
          Digital Accessibility Gateway · WCAG 2.2 AA
        </p>
      </div>

      {/* Exact Centre Bridge Accessible Hotspot Button (Keyboard + Screen Reader + Touch fallback) */}
      {phase === 'idle' && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <button
            type="button"
            id="spectacles-bridge-trigger"
            onClick={() => triggerPortalRef.current?.()}
            onPointerEnter={() => bridgeHoverSyncRef.current?.(true)}
            onPointerLeave={() => bridgeHoverSyncRef.current?.(false)}
            onFocus={() => bridgeHoverSyncRef.current?.(true)}
            onBlur={() => bridgeHoverSyncRef.current?.(false)}
            aria-label="Look through the center bridge of the spectacles to enter the Digital Accessibility Evaluation Suite"
            className={`touch-target pointer-events-auto relative -translate-y-4 flex h-28 w-28 items-center justify-center rounded-full opacity-0 transition-transform duration-300 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#f5b942] focus-visible:outline-offset-4 sm:h-32 sm:w-32 ${
              isHovered ? 'scale-110' : 'scale-100'
            }`}
            style={{ background: 'transparent' }}
          />
        </div>
      )}

      {/* Subtle text prompt below spectacles matching specification */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-10 z-20 flex flex-col items-center justify-center px-4 text-center transition-all duration-500 sm:bottom-12 ${
          phase === 'idle' ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <p className="font-display text-sm font-semibold uppercase tracking-[0.28em] text-[#f4f7fc] sm:text-base">
          {isHovered ? 'ENTER ACCESSIBILITY' : 'LOOK THROUGH THE LENS'}
        </p>
        <p className="mt-2 text-xs font-medium uppercase tracking-[0.24em] text-[#f5b942]">
          {isHovered ? 'TAP OR CLICK BRIDGE TO ENTER' : 'TAP OR CLICK TO ENTER'}
        </p>
      </div>

      {/* Live screen-reader announcement */}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </section>
  );
}
