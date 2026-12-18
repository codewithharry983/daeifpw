declare module 'three' {
  export const SRGBColorSpace: string;
  export const NoColorSpace: string;
  export const ACESFilmicToneMapping: number;
  export const DoubleSide: number;
  export const FrontSide: number;
  export const BackSide: number;
  export const AdditiveBlending: number;
  export const NormalBlending: number;
  export const LinearFilter: number;
  export const ClampToEdgeWrapping: number;
  export const PCFSoftShadowMap: number;

  export const MathUtils: {
    degToRad(degrees: number): number;
  };

  export class Vector2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    set(x: number, y: number): this;
    copy(v: Vector2): this;
    lerp(v: Vector2, alpha: number): this;
  }

  export class Vector3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    set(x: number, y: number, z: number): this;
    setScalar(scalar: number): this;
    copy(v: Vector3): this;
    lerp(v: Vector3, alpha: number): this;
    distanceTo(v: Vector3): number;
  }

  export class Color {
    constructor(color?: string | number);
    set(color: string | number): this;
  }

  export class Euler {
    x: number;
    y: number;
    z: number;
    set(x: number, y: number, z: number): this;
  }

  export class Object3D {
    position: Vector3;
    rotation: Euler;
    scale: Vector3;
    visible: boolean;
    name: string;
    castShadow: boolean;
    receiveShadow: boolean;
    userData: Record<string, unknown>;
    add(...object: Object3D[]): this;
    remove(...object: Object3D[]): this;
    lookAt(x: number | Vector3, y?: number, z?: number): void;
  }

  export class Group extends Object3D {}

  export class Scene extends Object3D {
    background: Color | Texture | null;
    environment: Texture | null;
    fog: Fog | FogExp2 | null;
  }

  export class Fog {
    constructor(color: number | string, near?: number, far?: number);
  }

  export class FogExp2 {
    constructor(color: number | string, density?: number);
  }

  export class PerspectiveCamera extends Object3D {
    fov: number;
    aspect: number;
    near: number;
    far: number;
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    updateProjectionMatrix(): void;
  }

  export class WebGLRenderer {
    domElement: HTMLCanvasElement;
    toneMapping: number;
    toneMappingExposure: number;
    outputColorSpace: string;
    shadowMap: { enabled: boolean; type: number };
    constructor(parameters?: Record<string, unknown>);
    setPixelRatio(value: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Scene, camera: PerspectiveCamera): void;
    dispose(): void;
  }

  export class PMREMGenerator {
    constructor(renderer: WebGLRenderer);
    fromScene(scene: Scene, sigma?: number): { texture: Texture; dispose(): void };
    dispose(): void;
  }

  export class Texture {
    colorSpace: string;
    minFilter: number;
    magFilter: number;
    wrapS: number;
    wrapT: number;
    needsUpdate: boolean;
    image?: { width: number; height: number };
    dispose(): void;
  }

  export class CanvasTexture extends Texture {
    constructor(canvas: HTMLCanvasElement);
  }

  export class TextureLoader {
    load(
      url: string,
      onLoad?: (texture: Texture) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (err: unknown) => void
    ): Texture;
  }

  export class Path {
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    bezierCurveTo(
      cp1X: number,
      cp1Y: number,
      cp2X: number,
      cp2Y: number,
      x: number,
      y: number
    ): this;
    quadraticCurveTo(cpX: number, cpY: number, x: number, y: number): this;
    closePath(): this;
  }

  export class Shape extends Path {
    holes: Path[];
  }

  export class Curve<T> {
    constructor();
    getPoints(divisions?: number): T[];
  }

  export class CatmullRomCurve3 extends Curve<Vector3> {
    constructor(points?: Vector3[], closed?: boolean, curveType?: string, tension?: number);
  }

  export class BufferGeometry {
    setAttribute(name: string, attribute: BufferAttribute): this;
    center(): this;
    translate(x: number, y: number, z: number): this;
    rotateX(angle: number): this;
    rotateY(angle: number): this;
    rotateZ(angle: number): this;
    scale(x: number, y: number, z: number): this;
    dispose(): void;
  }

  export class BufferAttribute {
    array: Float32Array;
    constructor(array: Float32Array, itemSize: number);
  }

  export class Float32BufferAttribute extends BufferAttribute {}

  export class ExtrudeGeometry extends BufferGeometry {
    constructor(shapes?: Shape | Shape[], options?: Record<string, unknown>);
  }

  export class ShapeGeometry extends BufferGeometry {
    constructor(shapes?: Shape | Shape[], curveSegments?: number);
  }

  export class PlaneGeometry extends BufferGeometry {
    constructor(width?: number, height?: number, widthSegments?: number, heightSegments?: number);
  }

  export class BoxGeometry extends BufferGeometry {
    constructor(
      width?: number,
      height?: number,
      depth?: number,
      widthSegments?: number,
      heightSegments?: number,
      depthSegments?: number
    );
  }

  export class CylinderGeometry extends BufferGeometry {
    constructor(
      radiusTop?: number,
      radiusBottom?: number,
      height?: number,
      radialSegments?: number
    );
  }

  export class SphereGeometry extends BufferGeometry {
    constructor(radius?: number, widthSegments?: number, heightSegments?: number);
  }

  export class RingGeometry extends BufferGeometry {
    constructor(innerRadius?: number, outerRadius?: number, thetaSegments?: number);
  }

  export class TubeGeometry extends BufferGeometry {
    constructor(
      path: Curve<Vector3>,
      tubularSegments?: number,
      radius?: number,
      radialSegments?: number,
      closed?: boolean
    );
  }

  export class Material {
    transparent: boolean;
    opacity: number;
    side: number;
    depthWrite: boolean;
    depthTest: boolean;
    blending: number;
    dispose(): void;
  }

  export class MeshPhysicalMaterial extends Material {
    color: Color;
    emissive: Color;
    emissiveIntensity: number;
    roughness: number;
    metalness: number;
    clearcoat: number;
    clearcoatRoughness: number;
    ior: number;
    reflectivity: number;
    envMapIntensity: number;
    transmission: number;
    thickness: number;
    constructor(parameters?: Record<string, unknown>);
  }

  export class MeshStandardMaterial extends Material {
    color: Color;
    emissive: Color;
    emissiveIntensity: number;
    roughness: number;
    metalness: number;
    envMapIntensity: number;
    map: Texture | null;
    constructor(parameters?: Record<string, unknown>);
  }

  export class MeshBasicMaterial extends Material {
    color: Color;
    map: Texture | null;
    constructor(parameters?: Record<string, unknown>);
  }

  export class ShaderMaterial extends Material {
    uniforms: Record<string, { value: unknown }>;
    constructor(parameters?: {
      uniforms?: Record<string, { value: unknown }>;
      vertexShader?: string;
      fragmentShader?: string;
      transparent?: boolean;
      depthWrite?: boolean;
      depthTest?: boolean;
      side?: number;
      blending?: number;
    });
  }

  export class PointsMaterial extends Material {
    color: Color;
    size: number;
    sizeAttenuation: boolean;
    constructor(parameters?: Record<string, unknown>);
  }

  export class Mesh extends Object3D {
    geometry: BufferGeometry;
    material: Material | Material[];
    renderOrder: number;
    constructor(geometry?: BufferGeometry, material?: Material | Material[]);
  }

  export class Points extends Object3D {
    geometry: BufferGeometry;
    material: Material;
    constructor(geometry?: BufferGeometry, material?: Material);
  }

  export class Light extends Object3D {
    color: Color;
    intensity: number;
  }

  export class AmbientLight extends Light {
    constructor(color?: number | string, intensity?: number);
  }

  export class DirectionalLight extends Light {
    shadow: {
      mapSize: Vector2;
      bias: number;
      camera: { near: number; far: number; left: number; right: number; top: number; bottom: number };
    };
    constructor(color?: number | string, intensity?: number);
  }

  export class SpotLight extends Light {
    target: Object3D;
    angle: number;
    penumbra: number;
    distance: number;
    decay: number;
    shadow: { mapSize: Vector2; bias: number };
    constructor(
      color?: number | string,
      intensity?: number,
      distance?: number,
      angle?: number,
      penumbra?: number,
      decay?: number
    );
  }

  export class PointLight extends Light {
    distance: number;
    decay: number;
    constructor(color?: number | string, intensity?: number, distance?: number, decay?: number);
  }

  export class Raycaster {
    setFromCamera(coords: Vector2, camera: PerspectiveCamera): void;
    intersectObject(object: Object3D, recursive?: boolean): Array<{ object: Object3D; distance: number; point: Vector3 }>;
    intersectObjects(objects: Object3D[], recursive?: boolean): Array<{ object: Object3D; distance: number; point: Vector3 }>;
  }
}

declare module 'three/examples/jsm/environments/RoomEnvironment.js' {
  import { Scene } from 'three';
  export class RoomEnvironment extends Scene {
    constructor();
  }
}
