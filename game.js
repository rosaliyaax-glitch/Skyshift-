import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050b19);
scene.fog = new THREE.Fog(0x050b19, 28, 85);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 150);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9bdfff, 0x101528, 2.1));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(8, 18, 10);
sun.castShadow = true;
scene.add(sun);

const mat = (color, emissive = 0x000000, roughness = 0.55) =>
  new THREE.MeshStandardMaterial({ color, emissive, roughness });

const floor = new THREE.Mesh(new THREE.BoxGeometry(42, 1, 42), mat(0x17283c));
floor.position.y = -0.55;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(42, 42, 0x1b9fbd, 0x24415a);
grid.position.y = -0.035;
scene.add(grid);

// Arena boundary walls
const wallMat = mat(0x10283b, 0x062b42);
[
  [0, 2, -21, 42, 4, 0.5], [0, 2, 21, 42, 4, 0.5],
  [-21, 2, 0, 0.5, 4, 42], [21, 2, 0, 0.5, 4, 42]
].forEach(([x,y,z,w,h,d]) => {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), wallMat);
  wall.position.set(x,y,z); wall.receiveShadow = true; scene.add(wall);
});

// Floating platforms
const platformMat = mat(0x24506a, 0x07374d);
const platforms = [
  [-9, 1.1, -7, 5, .45, 4], [8, 1.6, -8, 5, .45, 4],
  [-8, 2.0, 8, 4, .45, 4], [9, 1.0, 8, 5, .45, 4],
  [0, 2.8, -13, 6, .45, 3]
];
platforms.forEach(([x,y,z,w,h,d]) => {
  const p = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), platformMat);
  p.position.set(x,y,z); p.castShadow = true; p.receiveShadow = true; scene.add(p);
});

// Glowing scoring gate
const gate = new THREE.Group();
const gateMat = new THREE.MeshStandardMaterial({ color: 0x36eaff, emissive: 0x08bce8, emissiveIntensity: 2.2 });
const postGeo = new THREE.BoxGeometry(.35, 4.5, .35);
const leftPost = new THREE.Mesh(postGeo, gateMat); leftPost.position.set(-2, 2.25, 0);
const rightPost = new THREE.Mesh(postGeo, gateMat); rightPost.position.set(2, 2.25, 0);
const topBar = new THREE.Mesh(new THREE.BoxGeometry(4.35,.35,.35), gateMat); topBar.position.set(0,4.5,0);
gate.add(leftPost, rightPost, topBar);
gate.position.set(0,0,-17);
scene.add(gate);

// Player
const player = new THREE.Group();
const body = new THREE.Mesh(new THREE.CapsuleGeometry(.55, 1.05, 5, 10), mat(0xe9f7ff, 0x164d70, .35));
body.position.y = 1.05;
body.castShadow = true;
player.add(body);
const visor = new THREE.Mesh(new THREE.BoxGeometry(.62,.18,.12), mat(0x00d9ff, 0x00aaff, .2));
visor.position.set(0,1.48,-.48);
player.add(visor);
player.position.set(0,0,13);
scene.add(player);

// Flux Core
const core = new THREE.Group();
const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(.58, 2), new THREE.MeshStandardMaterial({
  color: 0xffd45c, emissive: 0xff8a00, emissiveIntensity: 2.4, metalness: .3, roughness: .2
}));
core.add(orb);
const ring = new THREE.Mesh(new THREE.TorusGeometry(.85,.055,8,40), mat(0xffd45c,0xff8a00));
ring.rotation.x = Math.PI/2;
core.add(ring);
core.position.set(0,1.2,0);
scene.add(core);

const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyR') reset(); });
addEventListener('keyup', e => keys[e.code] = false);
let started = false, carrying = false, score = 0, timeLeft = 60, lastTime = 0;
let verticalVelocity = 0, grounded = true, messageTimer = 0;
const scoreEl = document.querySelector('#score');
const timerEl = document.querySelector('#timer');
const message = document.querySelector('#message');
const toast = document.querySelector('#toast');

function say(text) {
  toast.textContent = text;
  messageTimer = 2;
}
function reset() {
  player.position.set(0,0,13);
  verticalVelocity = 0; grounded = true;
  core.position.set(0,1.2,0);
  core.visible = true; carrying = false;
  timeLeft = 60; score = 0;
  scoreEl.textContent = score; timerEl.textContent = timeLeft;
  say('RUN RESET');
}
document.querySelector('#startButton').addEventListener('click', () => {
  started = true;
  message.style.display = 'none';
  document.querySelector('#crosshair').style.display = 'block';
  lastTime = performance.now();
});

function update(dt, elapsed) {
  if (!started) return;
  timeLeft = Math.max(0, timeLeft - dt);
  timerEl.textContent = Math.ceil(timeLeft);

  let x = 0, z = 0;
  if (keys.KeyA || keys.ArrowLeft) x -= 1;
  if (keys.KeyD || keys.ArrowRight) x += 1;
  if (keys.KeyW || keys.ArrowUp) z -= 1;
  if (keys.KeyS || keys.ArrowDown) z += 1;
  const length = Math.hypot(x,z) || 1;
  const sprint = keys.ShiftLeft || keys.ShiftRight;
  const speed = sprint ? 10 : 7;
  player.position.x += (x / length) * speed * dt;
  player.position.z += (z / length) * speed * dt;
  player.position.x = THREE.MathUtils.clamp(player.position.x, -19.5, 19.5);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -19.5, 19.5);

  if ((keys.Space || keys.KeyW) && grounded && keys.Space) {
    verticalVelocity = 9; grounded = false;
  }
  verticalVelocity -= 22 * dt;
  player.position.y += verticalVelocity * dt;
  if (player.position.y <= 0) { player.position.y = 0; verticalVelocity = 0; grounded = true; }

  if (x || z) player.rotation.y = Math.atan2(x, z);

  if (!carrying && player.position.distanceTo(core.position) < 1.5) {
    carrying = true; core.visible = false; say('FLUX CORE ACQUIRED');
  }
  if (carrying) {
    const gateDistance = Math.hypot(player.position.x, player.position.z + 17);
    if (gateDistance < 2.3 && player.position.y < 1.2) {
      carrying = false; score++; scoreEl.textContent = score;
      core.visible = true; core.position.set((Math.random()-.5)*20,1.2,(Math.random()-.5)*18);
      say('SCORE! +1 FLUX');
    }
  }
  core.rotation.y += dt * 1.8;
  core.position.y = 1.2 + Math.sin(elapsed * 2.5) * .18;
  if (messageTimer > 0) { messageTimer -= dt; if (messageTimer <= 0) toast.textContent = ''; }

  // Follow camera
  const target = new THREE.Vector3(player.position.x, player.position.y + 1.2, player.position.z);
  const desired = new THREE.Vector3(player.position.x, player.position.y + 7, player.position.z + 11);
  camera.position.lerp(desired, 1 - Math.pow(.001, dt));
  camera.lookAt(target);
  if (timeLeft <= 0) {
    started = false;
    message.style.display = 'flex';
    message.querySelector('h1').textContent = 'TIME UP';
    message.querySelector('p').textContent = `You scored ${score} Flux point${score === 1 ? '' : 's'}. Press restart to run it again.`;
    document.querySelector('#startButton').textContent = 'PLAY AGAIN';
  }
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .04);
  update(dt, clock.elapsedTime);
  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
