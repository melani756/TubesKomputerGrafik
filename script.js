import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Scene, kamera, renderer ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa8d4f0);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 150);
camera.position.set(0, 5, 13);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.5, 0);

// --- Cahaya ---
const ambient = new THREE.AmbientLight(0xffffff, 0.45);
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(6, 10, 6);
sun.castShadow = true;
sun.shadow.camera.left = -10; sun.shadow.camera.right = 10;
sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -10;
const lampu = new THREE.PointLight(0xffc870, 0, 10);
lampu.position.set(5, 2.3, -2.5);
scene.add(ambient, sun, lampu);

// --- Helper ---
const bahan = (warna) => new THREE.MeshStandardMaterial({ color: warna });
function kotak(w, h, d, warna) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bahan(warna));
  m.castShadow = m.receiveShadow = true;
  return m;
}
const benda = {};
function tambah(nama, obj, x, z) {
  obj.position.x = x; obj.position.z = z;
  scene.add(obj);
  benda[nama] = obj;
}

// --- Tanah, bukit, dan pagar batas ---
const tanah = kotak(14, 0.2, 10, 0x6aa84f);
tanah.position.y = -0.1;
const bukit = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 16), bahan(0x4c8a3a));
bukit.scale.set(2.2, 0.7, 0.6);
bukit.position.set(0, 0, -8);
scene.add(tanah, bukit);

const pagarBelakang = kotak(14, 0.6, 0.12, 0x8b6b4a); pagarBelakang.position.set(0, 0.3, -5);
const pagarKiri = kotak(0.12, 0.6, 10, 0x8b6b4a); pagarKiri.position.set(-7, 0.3, 0);
const pagarKanan = kotak(0.12, 0.6, 10, 0x8b6b4a); pagarKanan.position.set(7, 0.3, 0);
scene.add(pagarBelakang, pagarKiri, pagarKanan);

// --- Benda-benda ---
// Barisan teh (3 barisan, tiap barisan berisi 8 semak)
function barisanTeh() {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), bahan(0x2e6b2e));
    s.scale.set(1, 0.7, 0.9);
    s.position.set(i * 0.9 - 3.15, 0.35, 0);
    s.castShadow = true;
    g.add(s);
  }
  return g;
}
tambah('Barisan teh 1', barisanTeh(), -2.5, -3.6);
tambah('Barisan teh 2', barisanTeh(), -2.5, -1.9);
tambah('Barisan teh 3', barisanTeh(), -2.5, -0.2);

// Jalan setapak
const jalan = kotak(12, 0.05, 1.2, 0xb08d6a);
jalan.position.y = 0.03;
const jalanGrup = new THREE.Group(); jalanGrup.add(jalan);
tambah('Jalan setapak', jalanGrup, 0, 2);

// Saung (juga tempat lampu malam)
const saung = new THREE.Group();
const lantaiSaung = kotak(2.4, 0.3, 2.4, 0x8b6b4a); lantaiSaung.position.y = 0.45;
saung.add(lantaiSaung);
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
  const tiang = kotak(0.12, 1.8, 0.12, 0x5e4630); tiang.position.set(x, 1.5, z); saung.add(tiang);
}
const atap = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.1, 4), bahan(0xc2a35a));
atap.position.y = 2.9; atap.rotation.y = Math.PI / 4; atap.castShadow = true;
saung.add(atap);
tambah('Saung', saung, 5, -2.5);

// Pohon besar
const pohon = new THREE.Group();
const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.4, 12), bahan(0x6b4a2e));
batang.position.y = 1.2; batang.castShadow = true;
const tajuk1 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 12), bahan(0x2f7a3a)); tajuk1.position.y = 3.1;
const tajuk2 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), bahan(0x3a8f45)); tajuk2.position.set(0.7, 3.8, 0.2);
tajuk1.castShadow = tajuk2.castShadow = true;
pohon.add(batang, tajuk1, tajuk2);
tambah('Pohon besar', pohon, -5.5, 3);

// Papan foto (tekstur foto anggota kelompok)
const papan = new THREE.Group();
const tiangPapan = kotak(0.1, 1.2, 0.1, 0x5e4630); tiangPapan.position.y = 0.6;
const bingkai = kotak(1.6, 1.1, 0.06, 0xffffff); bingkai.position.y = 1.5;
papan.add(tiangPapan, bingkai);
new THREE.TextureLoader().load('assets/kita.jpeg',
  (tex) => { tex.colorSpace = THREE.SRGBColorSpace; bingkai.material.map = tex; bingkai.material.needsUpdate = true; },
  undefined,
  () => console.warn('assets/kita.jpeg belum ada, papan tetap putih')
);
tambah('Papan foto', papan, 3, 3.6);

// --- UI transformasi ---
const pilih = document.getElementById('pilih');
Object.keys(benda).forEach((n) => pilih.add(new Option(n, n)));
const ui = {
  x: document.getElementById('posX'),
  z: document.getElementById('posZ'),
  r: document.getElementById('rotY'),
  s: document.getElementById('skala'),
};
function isiSlider() {
  const b = benda[pilih.value];
  ui.x.value = b.position.x; ui.z.value = b.position.z;
  ui.r.value = b.rotation.y; ui.s.value = b.scale.x;
}
pilih.onchange = isiSlider;
ui.x.oninput = () => benda[pilih.value].position.x = +ui.x.value;
ui.z.oninput = () => benda[pilih.value].position.z = +ui.z.value;
ui.r.oninput = () => benda[pilih.value].rotation.y = +ui.r.value;
ui.s.oninput = () => benda[pilih.value].scale.setScalar(+ui.s.value);
isiSlider();

// --- UI kamera ---
document.getElementById('btnFront').onclick = () => {
  camera.position.set(0, 3, 14); controls.target.set(0, 0.5, 0); controls.update();
};
document.getElementById('btnTop').onclick = () => {
  camera.position.set(0, 17, 0.01); controls.target.set(0, 0, 0); controls.update();
};

// --- UI cahaya ---
const intensitas = document.getElementById('intensitas');
const warna = document.getElementById('warna');
const btnMode = document.getElementById('btnMode');
let malam = false;
function terapkanCahaya() {
  const k = +intensitas.value;
  sun.intensity = malam ? k * 0.1 : k;
  ambient.intensity = malam ? 0.1 : 0.45;
  lampu.intensity = malam ? 30 : 0;
  sun.color.set(warna.value);
}
intensitas.oninput = warna.oninput = terapkanCahaya;
btnMode.onclick = () => {
  malam = !malam;
  scene.background.set(malam ? 0x0b1026 : 0xa8d4f0);
  btnMode.textContent = malam ? 'Mode siang' : 'Mode malam';
  terapkanCahaya();
};

// --- Loop ---
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });