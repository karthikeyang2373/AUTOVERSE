import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';
import './style.css';

const mount = document.querySelector('#vehicle-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#090d14');
scene.fog = new THREE.Fog('#090d14', 9, 24);
const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 100);
camera.position.set(6.4, 3.3, 7.2);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(mount.clientWidth, mount.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
mount.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.minDistance = 4; controls.maxDistance = 12; controls.target.set(0, .65, 0);
scene.add(new THREE.HemisphereLight(0xc8ddff, 0x17131c, 2.1));
const key = new THREE.DirectionalLight(0xffffff, 3.5); key.position.set(4, 7, 5); key.castShadow = true; scene.add(key);
const rim = new THREE.PointLight(0x2c8dff, 28, 12); rim.position.set(-4, 2.5, -3); scene.add(rim);
const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 80), new THREE.MeshStandardMaterial({ color: '#101722', metalness: .45, roughness: .65 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.04; floor.receiveShadow = true; scene.add(floor);
const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, .012, 8, 120), new THREE.MeshBasicMaterial({ color: '#2b6d9e', transparent: true, opacity: .5 }));
ring.rotation.x = Math.PI / 2; ring.position.y = .015; scene.add(ring);
const car = new THREE.Group(); scene.add(car);
const paint = new THREE.MeshPhysicalMaterial({ color: '#b91f35', metalness: .78, roughness: .22, clearcoat: 1, clearcoatRoughness: .12 });
const glass = new THREE.MeshPhysicalMaterial({ color: '#111d2b', metalness: .35, roughness: .12, transmission: .08 });
const dark = new THREE.MeshStandardMaterial({ color: '#080b10', metalness: .55, roughness: .4 });
function box(parent, size, pos, material, bevel=false) { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material); m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
box(car, [3.7,.48,1.55], [0,.62,0], paint);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9,.62,1.32), glass); cabin.position.set(-.12,1.13,0); cabin.castShadow=true; car.add(cabin);
box(car,[.85,.12,1.5],[1.45,.46,0],dark);
for (const x of [-1.25,1.25]) for (const z of [-.82,.82]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.22,32), dark); wheel.rotation.x=Math.PI/2; wheel.position.set(x,.43,z); wheel.castShadow=true; car.add(wheel); const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.235,24),new THREE.MeshStandardMaterial({color:'#aeb9c6',metalness:.9,roughness:.2})); hub.rotation.x=Math.PI/2;hub.position.copy(wheel.position);car.add(hub); }
const lightMat = new THREE.MeshBasicMaterial({color:'#e5f4ff'});
box(car,[.12,.12,1.05],[1.88,.7,0],lightMat);
box(car,[.1,.1,1.05],[-1.88,.7,0],new THREE.MeshBasicMaterial({color:'#ff304b'}));
car.position.y=.05;
const stars = new THREE.BufferGeometry(); const pts=[]; for(let i=0;i<500;i++) pts.push((Math.random()-.5)*18,Math.random()*7+.5,(Math.random()-.5)*18); stars.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:'#6c9bbd',size:.018,transparent:true,opacity:.65})));
let autoRotate = true;
document.querySelector('#spinBtn').addEventListener('click',()=>{autoRotate=!autoRotate;document.querySelector('#spinBtn').textContent=autoRotate?'↻  ROTATE VEHICLE':'Ⅱ  PAUSE ROTATION';});
function animate(){requestAnimationFrame(animate);if(autoRotate && !controls.dragging) car.rotation.y+=.0025;controls.update();renderer.render(scene,camera);} animate();
new ResizeObserver(()=>{const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}).observe(mount);
gsap.from('.hero-copy > *',{y:24,opacity:0,duration:.8,stagger:.09,ease:'power3.out'});
gsap.from('.studio-wrap',{opacity:0,scale:.96,duration:1.2,ease:'power3.out',delay:.2});

const vehicles=[
{id:1,kind:'car',brand:'Porsche',model:'911 Carrera',year:2025,price:'₹2.00 Cr*',power:'388 hp',engine:'3.0L Twin-Turbo Flat-6',type:'SPORTS CAR',tag:'ICONIC'},
{id:2,kind:'car',brand:'BMW',model:'M4 Competition',year:2025,price:'₹1.53 Cr*',power:'523 hp',engine:'3.0L Twin-Turbo Inline-6',type:'PERFORMANCE COUPÉ',tag:'PERFORMANCE'},
{id:3,kind:'car',brand:'Mercedes-Benz',model:'AMG GT',year:2025,price:'₹2.27 Cr*',power:'577 hp',engine:'4.0L V8 Biturbo',type:'GRAND TOURER',tag:'LUXURY'},
{id:4,kind:'bike',brand:'Ducati',model:'Panigale V4',year:2025,price:'₹29.99 Lakh*',power:'216 hp',engine:'1,103 cc V4',type:'SUPERBIKE',tag:'TRACK DNA'},
{id:5,kind:'bike',brand:'BMW Motorrad',model:'S 1000 RR',year:2025,price:'₹21.10 Lakh*',power:'210 hp',engine:'999 cc Inline-4',type:'SUPERBIKE',tag:'PRECISION'},
{id:6,kind:'bike',brand:'Triumph',model:'Street Triple RS',year:2025,price:'₹12.07 Lakh*',power:'128 hp',engine:'765 cc Inline-3',type:'NAKED SPORT',tag:'AGILE'}
];
const grid=document.querySelector('#vehicleGrid');let active='all';
function render(){const q=document.querySelector('#searchInput').value.toLowerCase();const list=vehicles.filter(v=>(active==='all'||v.kind===active)&&[v.brand,v.model,v.type].join(' ').toLowerCase().includes(q));grid.innerHTML=list.map(v=>`<article class="vehicle-card"><div class="card-art ${v.kind}"><span class="card-tag">${v.tag}</span><span class="vehicle-symbol">${v.kind==='car'?'◢':'◉'}</span><span class="art-caption">AUTOVERSE / ${String(v.id).padStart(3,'0')}</span></div><div class="card-info"><div class="card-kicker">${v.type} · ${v.year}</div><h3>${v.brand} <em>${v.model}</em></h3><div class="spec-row"><span>${v.power}</span><span>${v.engine}</span></div><div class="price-row"><div><small>INDICATIVE PRICE*</small><strong>${v.price}</strong></div><button class="details-btn" data-id="${v.id}" aria-label="View ${v.model} details">↗</button></div></div></article>`).join('')||'<p class="empty">No vehicles match your search.</p>';document.querySelectorAll('.details-btn').forEach(b=>b.addEventListener('click',()=>{const v=vehicles.find(x=>x.id===Number(b.dataset.id));alert(`${v.brand} ${v.model}\\n${v.type} · ${v.year}\\nPower: ${v.power}\\nEngine: ${v.engine}\\nDemo price: ${v.price}\\n\\nPlease verify current specs and pricing with the manufacturer.`);}));}
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.filter.active').classList.remove('active');b.classList.add('active');active=b.dataset.kind;render();}));
document.querySelector('#searchInput').addEventListener('input',render);render();
