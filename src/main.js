import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import spline from './spline';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';


// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 2;
scene.fog = new THREE.FogExp2(0x000000, 0.3);
scene.add(camera);

// Tube geometry from spline
const tubeGeo = new THREE.TubeGeometry(spline, 222, 0.65, 16, true);

// Create edges geometry from the tube
const edgesGeo = new THREE.EdgesGeometry(tubeGeo, 0.2);
const edgesMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
const edgesMesh = new THREE.LineSegments(edgesGeo, edgesMat);
scene.add(edgesMesh);

// Create the tube mesh itself
const tubeMat = new THREE.MeshBasicMaterial({
  color: 0xff0000,
  side: THREE.DoubleSide,
  wireframe: true
});
const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
scene.add(tubeMesh);


//bunches of boxes
const numberofboxes = 60;
const size = .075
const boxgeometry = new THREE.BoxGeometry(size,size,size);
for (let i = 0; i < numberofboxes; i++) {
  const boxmat = new THREE.MeshBasicMaterial({color:"white",wireframe:true})
  const boxmesh = new THREE.Mesh(boxgeometry,boxmat)
  const p = (i/numberofboxes* Math.random()  *1)%1;
  const pos = tubeGeo.parameters.path.getPointAt(p);
  pos.x += Math.random() - .4
  pos.z += Math.random() - .4
  boxmesh.position.copy(pos);
  const rote = new THREE.Vector3(
Math.random() * Math.PI,
Math.random() * Math.PI,
Math.random() * Math.PI
  )
  boxmesh.rotation.set(rote.x,rote.y,rote.z);
  const helper = new THREE.BoxHelper(boxmesh,0Xffff00)
  helper.rotation.set(rote.x,rote.y,rote.z)
  scene.add(helper)
  // scene.add(boxmesh)
}
// // Renderer
const canvas = document.querySelector('#canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));





// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Post-processing setup
const composer = new EffectComposer(renderer);

const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.5,  // strength
  0.4,  // radius
  0.02  // threshold
);
composer.addPass(bloomPass);



// Camera animation
function updateCamera(t) {
  const time = t * 0.5;
  const loopTime = 30000; // 30 seconds
  const p = (time % loopTime) / loopTime;

  const camPos = tubeGeo.parameters.path.getPointAt(p);
  const lookAtPos = tubeGeo.parameters.path.getPointAt((p + 0.01) % 1);

  camera.position.copy(camPos);
  camera.lookAt(lookAtPos);
}

// Animation loop
function animate(t = 0) {
  requestAnimationFrame(animate);
  updateCamera(t);
  controls.update();
 composer.render();
}
animate();
