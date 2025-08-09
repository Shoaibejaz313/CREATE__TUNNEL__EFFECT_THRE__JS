import * as THREE from "three";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

// --- Scene & Camera ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000);
scene.add(camera);
camera.position.z = 10;

// --- Textures ---
let textureLoader = new THREE.TextureLoader();
const earthTexture = textureLoader.load("./earth.jpg");
const earthLightMap = textureLoader.load("./earthlights1k.jpg");
const earthCloudMap = textureLoader.load("./earthcloudmap.jpg");

// --- Earth Group ---
let earthgroup = new THREE.Group();
earthgroup.rotation.z = 23.4 * Math.PI / 180; // tilt
scene.add(earthgroup);

// --- Earth Main Mesh ---
const geometry = new THREE.IcosahedronGeometry(5, 12);
const material = new THREE.MeshStandardMaterial({
  emissive: new THREE.Color(0x00aaff),
  roughness: 0.7,
  metalness: 0.1,
  flatShading: true,
  map: earthTexture
});
const mesh = new THREE.Mesh(geometry, material);
earthgroup.add(mesh);

// --- City Lights Layer ---
let lightMaterial = new THREE.MeshBasicMaterial({
  map: earthLightMap,
  blending: THREE.AdditiveBlending
});
let lightMesh = new THREE.Mesh(geometry, lightMaterial);
earthgroup.add(lightMesh);

// --- Clouds Layer ---
const cloudMaterial = new THREE.MeshBasicMaterial({
  map: earthCloudMap,
  opacity: 0.2,
  transparent: true,
  blending: THREE.AdditiveBlending
});
const cloudMesh = new THREE.Mesh(geometry, cloudMaterial);
earthgroup.add(cloudMesh);

// --- Atmosphere Rim Glow ---
const atmosphereGeometry = new THREE.IcosahedronGeometry(5.2, 12);
const atmosphereMaterial = new THREE.ShaderMaterial({
  vertexShader: `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    void main() {
      float intensity = pow(0.8 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
      gl_FragColor = vec4(0.3, 0.6, 1.0, 1.0) * intensity;
    }
  `,
  blending: THREE.AdditiveBlending,
  side: THREE.BackSide,
  transparent: true
});
const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
earthgroup.add(atmosphereMesh);

// --- Lighting ---
const directionLight = new THREE.DirectionalLight(0xffffff);
directionLight.position.set(-2, 0.5, 1.5);
scene.add(directionLight);

// --- Stars Background ---
function addStars(count) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];

  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 2000;
    const y = (Math.random() - 0.5) * 2000;
    const z = (Math.random() - 0.5) * 2000;
    positions.push(x, y, z);
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1,
    sizeAttenuation: true
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
}
addStars(20000);

// --- Renderer ---
const canvas = document.querySelector("#canvas");
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.setSize(innerWidth, innerHeight);

// --- Orbit Controls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.autoRotate = true;
controls.enableDamping = true;
controls.dampingFactor = 0.005;

// --- Postprocessing Bloom ---
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight),
  1.5, // strength
  0.4, // radius
  0.85 // threshold
);
composer.addPass(bloomPass);

// --- Animate Loop ---
function animate() {
  requestAnimationFrame(animate);
  composer.render(); // use composer instead of renderer
  controls.update();
}
animate();
