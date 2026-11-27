/* ═══════════════════════════════════════════════════════════════
   LIGHTCRAFT MEDIA — 3D Atom Orb with Shining Orbiting Stars
   ═══════════════════════════════════════════════════════════════ */

import * as THREE from 'three';

let scene, camera, renderer, orbGroup;
let mouseX = 0, mouseY = 0;
let targetRotX = 0, targetRotY = 0;
let stars = [];
let orbitalRings = [];
let animationId;

export function initThreeOrb() {
  const container = document.getElementById('webgl-canvas-container');
  if (!container) return;

  // Skip Three.js entirely on mobile/touch devices to prevent lag
  const isMobile = window.matchMedia('(max-width: 768px)').matches || 
                   window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (isMobile) {
    // Show a CSS fallback gradient orb instead
    container.style.cssText = `background: radial-gradient(circle at 60% 50%, rgba(201,24,74,0.18) 0%, rgba(244,172,183,0.08) 50%, transparent 75%); pointer-events: none;`;
    return;
  }

  const isLowPower = navigator.hardwareConcurrency <= 4;

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 28;

  renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isLowPower ? 1 : 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  // Main group for everything (mouse interaction rotates this)
  orbGroup = new THREE.Group();
  scene.add(orbGroup);

  // ── Central Orb (Pink Glass Nucleus) ──
  const envMap = generateEnvMap();
  const coreGeometry = new THREE.SphereGeometry(4.5, isLowPower ? 24 : 48, isLowPower ? 24 : 48);
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xF4ACB7,
    emissive: 0x330018,
    roughness: 0.08,
    metalness: 0.05,
    transmission: 0.92,
    thickness: 2.5,
    ior: 1.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMap: envMap,
    envMapIntensity: 1.8
  });
  const coreOrb = new THREE.Mesh(coreGeometry, coreMaterial);
  orbGroup.add(coreOrb);

  // Inner glow sphere
  const glowGeometry = new THREE.SphereGeometry(4.8, isLowPower ? 12 : 24, isLowPower ? 12 : 24);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0xF4ACB7,
    transparent: true,
    opacity: 0.08,
    side: THREE.BackSide
  });
  orbGroup.add(new THREE.Mesh(glowGeometry, glowMaterial));

  // ── 3D Atom Orbital Rings ──
  createOrbitalRing(orbGroup, 8.5, 0xF4ACB7, 0, 0, Math.PI * 0.15);       // Ring 1 - slight tilt
  createOrbitalRing(orbGroup, 9.5, 0xC9184A, Math.PI * 0.35, 0, 0);        // Ring 2 - more tilt
  createOrbitalRing(orbGroup, 10.5, 0xFFB6C1, Math.PI * 0.55, Math.PI * 0.3, 0); // Ring 3 - cross tilt

  // ── Orbiting Shining Stars ──
  createOrbitingStars(orbGroup, 8.5, 2, 0, 0, Math.PI * 0.15, 0.008);     // Stars on ring 1
  createOrbitingStars(orbGroup, 9.5, 2, Math.PI * 0.35, 0, 0, -0.006);    // Stars on ring 2
  createOrbitingStars(orbGroup, 10.5, 1, Math.PI * 0.55, Math.PI * 0.3, 0, 0.005); // Stars on ring 3

  // ── Lighting ──
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 2);
  dirLight.position.set(10, 10, 10);
  scene.add(dirLight);

  const pinkLight = new THREE.PointLight(0xC9184A, 3, 60);
  pinkLight.position.set(-10, -5, 5);
  scene.add(pinkLight);

  const roseLight = new THREE.PointLight(0xF4ACB7, 2, 40);
  roseLight.position.set(8, 8, -5);
  scene.add(roseLight);

  // ── Event Listeners ──
  document.addEventListener('mousemove', onMouseMove);
  window.addEventListener('resize', onResize);

  animate();
}

// ── Create a single orbital ring (torus) ──
function createOrbitalRing(parent, radius, color, rotX, rotY, rotZ) {
  const ringGeometry = new THREE.TorusGeometry(radius, 0.04, 8, 64);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: color,
    transparent: true,
    opacity: 0.25
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.set(rotX, rotY, rotZ);
  parent.add(ring);
  orbitalRings.push(ring);
  return ring;
}

// ── Create orbiting shining stars along a ring path ──
function createOrbitingStars(parent, orbitRadius, count, tiltX, tiltY, tiltZ, speed) {
  const starGroup = new THREE.Group();
  starGroup.rotation.set(tiltX, tiltY, tiltZ);
  parent.add(starGroup);

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 / count) * i;
    
    // Star core (bright point)
    const starGeometry = new THREE.SphereGeometry(0.18, 8, 8);
    const starMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF
    });
    const star = new THREE.Mesh(starGeometry, starMaterial);
    
    // Star glow (larger transparent sphere)
    const glowGeometry = new THREE.SphereGeometry(0.5, 8, 8);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xFFE4E8,
      transparent: true,
      opacity: 0.5
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    star.add(glow);

    // Outer sparkle glow
    const sparkleGeometry = new THREE.SphereGeometry(0.9, 6, 6);
    const sparkleMaterial = new THREE.MeshBasicMaterial({
      color: 0xF4ACB7,
      transparent: true,
      opacity: 0.15
    });
    star.add(new THREE.Mesh(sparkleGeometry, sparkleMaterial));

    // Star cross flare (4-point star shape using planes)
    const flareMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });
    
    // Horizontal flare
    const hFlareGeo = new THREE.PlaneGeometry(1.2, 0.06);
    const hFlare = new THREE.Mesh(hFlareGeo, flareMat);
    star.add(hFlare);

    // Vertical flare
    const vFlareGeo = new THREE.PlaneGeometry(0.06, 1.2);
    const vFlare = new THREE.Mesh(vFlareGeo, flareMat);
    star.add(vFlare);

    // Position along orbit
    star.position.x = Math.cos(angle) * orbitRadius;
    star.position.z = Math.sin(angle) * orbitRadius;

    starGroup.add(star);

    stars.push({
      mesh: star,
      glow: glow,
      group: starGroup,
      angle: angle,
      radius: orbitRadius,
      speed: speed,
      pulseOffset: Math.random() * Math.PI * 2,
      baseScale: 0.8 + Math.random() * 0.4
    });
  }
}

// ── Procedural Environment Map ──
function generateEnvMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.4, '#F5EBE0');
  gradient.addColorStop(0.7, '#F4ACB7');
  gradient.addColorStop(1, '#C9184A');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(50, 40, 30, 100);
  ctx.fillRect(175, 60, 35, 60);
  ctx.fillRect(100, 5, 50, 20);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
}

function animate() {
  animationId = requestAnimationFrame(animate);
  const time = Date.now() * 0.001;

  // Smooth mouse follow for the whole group
  targetRotX += (mouseY * 0.3 - targetRotX) * 0.04;
  targetRotY += (mouseX * 0.4 - targetRotY) * 0.04;
  
  orbGroup.rotation.x = targetRotX;
  orbGroup.rotation.y += 0.002; // Base slow rotation
  orbGroup.rotation.y += (targetRotY - orbGroup.rotation.y) * 0.02;

  // Gentle bobbing
  orbGroup.position.y = Math.sin(time * 0.5) * 0.4;

  // Animate each orbiting star
  stars.forEach(starData => {
    // Update angle for revolution
    starData.angle += starData.speed;

    // Position on orbit
    starData.mesh.position.x = Math.cos(starData.angle) * starData.radius;
    starData.mesh.position.z = Math.sin(starData.angle) * starData.radius;

    // Pulsing glow effect (shining)
    const pulse = 0.7 + Math.sin(time * 3 + starData.pulseOffset) * 0.3;
    const scale = starData.baseScale * pulse;
    starData.mesh.scale.setScalar(scale);

    // Rotate flare to always face camera somewhat
    starData.mesh.lookAt(camera.position);

    // Glow intensity variation
    if (starData.glow) {
      starData.glow.material.opacity = 0.3 + Math.sin(time * 2.5 + starData.pulseOffset) * 0.2;
    }
  });

  // Subtle ring opacity pulsing
  orbitalRings.forEach((ring, i) => {
    ring.material.opacity = 0.15 + Math.sin(time * 1.5 + i * 1.2) * 0.1;
  });

  // Pulsing point lights
  scene.children.forEach(child => {
    if (child.isPointLight) {
      child.intensity = 2 + Math.sin(time * 2 + child.position.x) * 1;
    }
  });

  renderer.render(scene, camera);
}

export function disposeThreeOrb() {
  if (animationId) cancelAnimationFrame(animationId);
  if (renderer) {
    renderer.dispose();
    const container = document.getElementById('webgl-canvas-container');
    if (container) container.innerHTML = '';
  }
  document.removeEventListener('mousemove', onMouseMove);
  window.removeEventListener('resize', onResize);
  stars = [];
  orbitalRings = [];
}
