import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import './style.css';

const mount = document.querySelector('#vehicle-canvas');
const status = document.querySelector('#modelStatus');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#080b11');
scene.fog = new THREE.Fog('#080b11', 11, 30);
const camera = new THREE.PerspectiveCamera(36, mount.clientWidth / mount.clientHeight, 0.1, 100);
camera.position.set(6.2, 3.1, 7.4);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(mount.clientWidth, mount.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 3.4;
controls.maxDistance = 13;
controls.maxPolarAngle = Math.PI * 0.49;
controls.target.set(0, 0.7, 0);

scene.add(new THREE.HemisphereLight(0xe5efff, 0x17131c, 1.6));
const key = new THREE.DirectionalLight(0xffffff, 3.4);
key.position.set(4, 8, 5); key.castShadow = true; scene.add(key);
const fill = new THREE.DirectionalLight(0xffd6c2, 2.1);
fill.position.set(-5, 3, 2); scene.add(fill);
const rim = new THREE.PointLight(0x3c8dff, 35, 15);
rim.position.set(-4, 2.5, -4); scene.add(rim);
const redRim = new THREE.PointLight(0xff253f, 20, 10);
redRim.position.set(4, 1.5, -3); scene.add(redRim);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(8, 96),
  new THREE.MeshStandardMaterial({ color: '#111923', metalness: .5, roughness: .38 })
);
floor.rotation.x = -Math.PI / 2; floor.position.y = -.04; floor.receiveShadow = true; scene.add(floor);
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(3.25, .012, 8, 140),
  new THREE.MeshBasicMaterial({ color: '#d8ff3e', transparent: true, opacity: .35 })
);
ring.rotation.x = Math.PI / 2; ring.position.y = .005; scene.add(ring);

const vehicleRoot = new THREE.Group();
scene.add(vehicleRoot);
let loadedRealModel = false;

// A refined fallback keeps the studio usable until a properly licensed Ferrari GLB is added.
function createStudioFallback() {
  vehicleRoot.clear();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: '#b5122b', metalness: .72, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#101923', metalness: .3, roughness: .12, clearcoat: 1 });
  const carbon = new THREE.MeshStandardMaterial({ color: '#080a0e', metalness: .55, roughness: .3 });
  const silver = new THREE.MeshStandardMaterial({ color: '#aeb8c4', metalness: .95, roughness: .18 });
  const addMesh = (geo, mat, pos, scale) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos); if (scale) mesh.scale.set(...scale);
    mesh.castShadow = true; mesh.receiveShadow = true; vehicleRoot.add(mesh); return mesh;
  };
  addMesh(new THREE.BoxGeometry(3.8,.42,1.62), bodyMat, [0,.58,0], [1,1,1]);
  addMesh(new THREE.BoxGeometry(2.25,.52,1.34), bodyMat, [-.18,.84,0], [1,1,1]);
  addMesh(new THREE.BoxGeometry(1.65,.55,1.22), glassMat, [-.15,1.16,0], [1,1,1]);
  addMesh(new THREE.BoxGeometry(.85,.12,1.68), carbon, [1.45,.39,0]);
  addMesh(new THREE.BoxGeometry(.12,.08,1.05), new THREE.MeshBasicMaterial({color:'#f4f7ff'}), [1.91,.65,0]);
  addMesh(new THREE.BoxGeometry(.1,.08,1.1), new THREE.MeshBasicMaterial({color:'#ff253f'}), [-1.91,.65,0]);
  for (const x of [-1.25,1.25]) for (const z of [-.83,.83]) {
    const tire = addMesh(new THREE.CylinderGeometry(.43,.43,.25,48), carbon, [x,.43,z]);
    tire.rotation.x = Math.PI / 2;
    const hub = addMesh(new THREE.CylinderGeometry(.25,.25,.265,40), silver, [x,.43,z]);
    hub.rotation.x = Math.PI / 2;
    const cap = addMesh(new THREE.CylinderGeometry(.09,.09,.28,24), carbon, [x,.43,z]);
    cap.rotation.x = Math.PI / 2;
  }
  vehicleRoot.position.y = .03;
  status.textContent = 'PREVIEW MODEL · ADD LICENSED GLB FOR EXACT FERRARI';
  status.classList.add('is-preview');
}

function fitModel(model) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const scale = 4.4 / maxDim;
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  vehicleRoot.clear();
  vehicleRoot.add(model);
  loadedRealModel = true;
  status.textContent = 'FERRARI 296 GTB · 3D MODEL LOADED';
  status.classList.remove('is-preview');
  controls.target.set(0, .72, 0);
}

createStudioFallback();
const loader = new GLTFLoader();
loader.load(
  '/models/ferrari-296-gtb.glb',
  (gltf) => {
    gltf.scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true; obj.receiveShadow = true;
        if (obj.material) {
          obj.material.envMapIntensity = 1.25;
          obj.material.needsUpdate = true;
        }
      }
    });
    fitModel(gltf.scene);
  },
  (event) => {
    if (event.total > 0) status.textContent = `LOADING FERRARI MODEL · ${Math.round(event.loaded / event.total * 100)}%`;
  },
  () => {
    status.textContent = 'PREVIEW MODEL · FERRARI GLB NOT INSTALLED YET';
    status.classList.add('is-preview');
  }
);

const stars = new THREE.BufferGeometry();
const pts = [];
for (let i=0;i<420;i++) pts.push((Math.random()-.5)*20,Math.random()*7+.5,(Math.random()-.5)*20);
stars.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:'#8aa9c7',size:.016,transparent:true,opacity:.6})));

let autoRotate = true;
document.querySelector('#spinBtn').addEventListener('click', () => {
  autoRotate = !autoRotate;
  document.querySelector('#spinBtn').textContent = autoRotate ? '↻  ROTATE VEHICLE' : 'Ⅱ  PAUSE ROTATION';
});
document.querySelector('#resetViewBtn').addEventListener('click', () => {
  gsap.to(camera.position, { x:6.2, y:3.1, z:7.4, duration:.8, ease:'power2.out' });
  controls.target.set(0,.7,0);
});
document.querySelectorAll('[data-paint]').forEach((button) => {
  button.addEventListener('click', () => {
    const color = new THREE.Color(button.dataset.paint);
    vehicleRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (mat.color && (mat.metalness > .35 || mat.clearcoat > 0.3)) mat.color.copy(color);
      });
    });
    document.querySelectorAll('[data-paint]').forEach((b) => b.classList.toggle('selected', b === button));
  });
});

function animate() {
  requestAnimationFrame(animate);
  if (autoRotate && !controls.dragging) vehicleRoot.rotation.y += .0022;
  controls.update();
  renderer.render(scene,camera);
}
animate();
new ResizeObserver(() => {
  const w=mount.clientWidth,h=mount.clientHeight;
  camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h);
}).observe(mount);
gsap.from('.hero-copy > *',{y:24,opacity:0,duration:.8,stagger:.09,ease:'power3.out'});
gsap.from('.studio-wrap',{opacity:0,scale:.97,duration:1.1,ease:'power3.out',delay:.15});

const vehicles=[
{id:1,kind:'car',brand:'Ferrari',model:'296 GTB',year:2025,price:'Verify locally',power:'830 cv (combined)',engine:'3.0L Twin-Turbo V6 + e-motor',type:'PLUG-IN HYBRID BERLINETTA',tag:'STUDIO FEATURE'},
{id:2,kind:'car',brand:'Porsche',model:'911 Carrera',year:2025,price:'₹2.00 Cr*',power:'388 hp',engine:'3.0L Twin-Turbo Flat-6',type:'SPORTS CAR',tag:'ICONIC'},
{id:3,kind:'car',brand:'BMW',model:'M4 Competition',year:2025,price:'₹1.53 Cr*',power:'523 hp',engine:'3.0L Twin-Turbo Inline-6',type:'PERFORMANCE COUPÉ',tag:'PERFORMANCE'},
{id:4,kind:'car',brand:'Mercedes-Benz',model:'AMG GT',year:2025,price:'₹2.27 Cr*',power:'577 hp',engine:'4.0L V8 Biturbo',type:'GRAND TOURER',tag:'LUXURY'},
{id:5,kind:'bike',brand:'Ducati',model:'Panigale V4',year:2025,price:'₹29.99 Lakh*',power:'216 hp',engine:'1,103 cc V4',type:'SUPERBIKE',tag:'TRACK DNA'},
{id:6,kind:'bike',brand:'BMW Motorrad',model:'S 1000 RR',year:2025,price:'₹21.10 Lakh*',power:'210 hp',engine:'999 cc Inline-4',type:'SUPERBIKE',tag:'PRECISION'},
{id:7,kind:'bike',brand:'Triumph',model:'Street Triple RS',year:2025,price:'₹12.07 Lakh*',power:'128 hp',engine:'765 cc Inline-3',type:'NAKED SPORT',tag:'AGILE'}
];
const grid=document.querySelector('#vehicleGrid');
let active='all';
function render(){
  const q=document.querySelector('#searchInput').value.toLowerCase();
  const list=vehicles.filter(v=>(active==='all'||v.kind===active)&&[v.brand,v.model,v.type].join(' ').toLowerCase().includes(q));
  grid.innerHTML=list.map(v=>`<article class="vehicle-card"><div class="card-art ${v.kind}"><span class="card-tag">${v.tag}</span><span class="vehicle-symbol">${v.kind==='car'?'◢':'◉'}</span><span class="art-caption">AUTOVERSE / ${String(v.id).padStart(3,'0')}</span></div><div class="card-info"><div class="card-kicker">${v.type} · ${v.year}</div><h3>${v.brand} <em>${v.model}</em></h3><div class="spec-row"><span>${v.power}</span><span>${v.engine}</span></div><div class="price-row"><div><small>PRICE / MARKET DEPENDENT</small><strong>${v.price}</strong></div><button class="details-btn" data-id="${v.id}" aria-label="View ${v.model} details">↗</button></div></div></article>`).join('')||'<p class="empty">No vehicles match your search.</p>';
  document.querySelectorAll('.details-btn').forEach(b=>b.addEventListener('click',()=>{
    const v=vehicles.find(x=>x.id===Number(b.dataset.id));
    alert(`${v.brand} ${v.model}\n${v.type} · ${v.year}\nPower: ${v.power}\nEngine: ${v.engine}\nPrice: ${v.price}\n\nPlease verify current specifications and pricing with the manufacturer.`);
  }));
}
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{
  document.querySelector('.filter.active').classList.remove('active');
  b.classList.add('active'); active=b.dataset.kind; render();
}));
document.querySelector('#searchInput').addEventListener('input',render);
render();
