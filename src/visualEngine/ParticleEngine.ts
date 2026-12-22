import * as THREE from 'three';

interface AmbientParticleSlot {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  speedY: number;
  phase: number;
  scale: number;
  colorHex: number;
}

interface EnergyBurstSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  scale: number;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

/**
 * ParticleEngine
 * Zero-GC InstancedMesh particle engine supporting ambient futuristic forest motes
 * and outward-exploding energy sparks triggered by Royal Sonic Energy Waves.
 */
export class ParticleEngine {
  private ambientMesh: THREE.InstancedMesh | null = null;
  private burstMesh: THREE.InstancedMesh | null = null;
  private ambientGeo: THREE.OctahedronGeometry | null = null;
  private burstGeo: THREE.OctahedronGeometry | null = null;
  private ambientMat: THREE.MeshBasicMaterial | null = null;
  private burstMat: THREE.MeshBasicMaterial | null = null;

  private ambientSlots: AmbientParticleSlot[] = [];
  private burstSlots: EnergyBurstSlot[] = [];
  private burstCursor = 0;

  public mount(
    scene: THREE.Scene,
    ambientCount: number,
    burstPoolCount: number
  ): void {
    this.dispose(scene);

    const safeAmbient = Math.max(8, ambientCount);
    const safeBurst = Math.max(12, burstPoolCount);

    this.ambientGeo = new THREE.OctahedronGeometry(0.042, 0);
    this.ambientMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85,
    });
    this.ambientMesh = new THREE.InstancedMesh(this.ambientGeo, this.ambientMat, safeAmbient);
    this.ambientMesh.frustumCulled = false;
    this.ambientMesh.renderOrder = 6;

    const palette = [0x38bdf8, 0xa855f7, 0xfbbf24, 0x67e8f9, 0xf472b6];
    this.ambientSlots = [];
    for (let i = 0; i < safeAmbient; i++) {
      const bx = (Math.random() - 0.5) * 16;
      const by = 0.25 + Math.random() * 5.8;
      const bz = -10.5 + Math.random() * 14.5;
      const colorHex = palette[i % palette.length];
      _color.setHex(colorHex);
      this.ambientMesh.setColorAt(i, _color);
      this.ambientSlots.push({
        x: bx,
        y: by,
        z: bz,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        speedY: 0.22 + Math.random() * 0.48,
        phase: i * 0.67 + Math.random() * Math.PI,
        scale: 0.55 + Math.random() * 0.95,
        colorHex,
      });
    }
    if (this.ambientMesh.instanceColor) {
      this.ambientMesh.instanceColor.needsUpdate = true;
    }
    scene.add(this.ambientMesh);

    this.burstGeo = new THREE.OctahedronGeometry(0.058, 0);
    this.burstMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.92,
    });
    this.burstMesh = new THREE.InstancedMesh(this.burstGeo, this.burstMat, safeBurst);
    this.burstMesh.frustumCulled = false;
    this.burstMesh.renderOrder = 7;

    this.burstSlots = [];
    for (let i = 0; i < safeBurst; i++) {
      const hex = palette[i % palette.length];
      _color.setHex(hex);
      this.burstMesh.setColorAt(i, _color);
      _dummy.position.set(0, -999, 0);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, _dummy.matrix);
      this.burstSlots.push({
        active: false,
        x: 0,
        y: -999,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        maxAge: 1,
        scale: 1,
      });
    }
    if (this.burstMesh.instanceColor) {
      this.burstMesh.instanceColor.needsUpdate = true;
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
    scene.add(this.burstMesh);
  }

  public emitConeBurst(
    originX: number,
    originY: number,
    originZ: number,
    count: number,
    speed = 4.6
  ): void {
    if (!this.burstMesh || this.burstSlots.length === 0) return;
    const n = Math.min(count, this.burstSlots.length);
    const palette = [0x38bdf8, 0xa855f7, 0xfde047, 0xf472b6, 0x22d3ee];

    for (let i = 0; i < n; i++) {
      const idx = this.burstCursor;
      this.burstCursor = (this.burstCursor + 1) % this.burstSlots.length;
      const slot = this.burstSlots[idx];

      // Ring / forward cone spread from mouth/head outward toward camera
      const angle = (i / Math.max(1, n)) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const radialSpd = speed * (0.45 + Math.random() * 0.65);
      const forwardSpd = speed * (0.55 + Math.random() * 0.75);

      slot.active = true;
      slot.x = originX + Math.cos(angle) * 0.16;
      slot.y = originY + Math.sin(angle) * 0.14;
      slot.z = originZ + 0.1;
      slot.vx = Math.cos(angle) * radialSpd;
      slot.vy = Math.sin(angle) * radialSpd + 0.25;
      slot.vz = forwardSpd;
      slot.age = 0;
      slot.maxAge = 0.85 + Math.random() * 0.55;
      slot.scale = 0.65 + Math.random() * 1.1;

      _color.setHex(palette[(i + idx) % palette.length]);
      this.burstMesh.setColorAt(idx, _color);
    }

    if (this.burstMesh.instanceColor) {
      this.burstMesh.instanceColor.needsUpdate = true;
    }
  }

  public update(dt: number, elapsed: number, waveIntensity: number, sceneAlpha: number): void {
    if (this.ambientMesh) {
      for (let i = 0; i < this.ambientSlots.length; i++) {
        const s = this.ambientSlots[i];
        const yLoop = ((s.baseY + elapsed * (s.speedY + waveIntensity * 0.5)) % 5.8) + 0.2;
        const swayX = Math.sin(elapsed * 1.3 + s.phase) * (0.35 + waveIntensity * 0.35);
        const pushZ = waveIntensity * 0.4 * Math.sin(elapsed * 3.0 + s.phase);
        _dummy.position.set(s.baseX + swayX, yLoop, s.baseZ + pushZ);
        _dummy.rotation.set(elapsed + s.phase, elapsed * 1.4, 0);
        const pulseScale =
          s.scale *
          sceneAlpha *
          (0.75 + waveIntensity * 0.65) *
          (0.72 + 0.28 * Math.sin(elapsed * 3.5 + s.phase));
        _dummy.scale.setScalar(Math.max(0.0001, pulseScale));
        _dummy.updateMatrix();
        this.ambientMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.ambientMesh.instanceMatrix.needsUpdate = true;
    }

    if (this.burstMesh) {
      for (let i = 0; i < this.burstSlots.length; i++) {
        const b = this.burstSlots[i];
        if (!b.active) continue;
        b.age += dt;
        const p = b.age / b.maxAge;
        if (p >= 1) {
          b.active = false;
          _dummy.position.set(0, -999, 0);
          _dummy.scale.setScalar(0.0001);
          _dummy.updateMatrix();
          this.burstMesh.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const drag = Math.pow(0.42, dt);
        b.vx *= drag;
        b.vy *= drag;
        b.vz *= Math.pow(0.6, dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;

        _dummy.position.set(b.x, b.y, b.z);
        _dummy.rotation.set(b.age * 4, b.age * 5, 0);
        const s = b.scale * (1 - p * p) * sceneAlpha;
        _dummy.scale.setScalar(Math.max(0.0001, s));
        _dummy.updateMatrix();
        this.burstMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.burstMesh.instanceMatrix.needsUpdate = true;
    }
  }

  public dispose(scene?: THREE.Scene): void {
    if (scene) {
      if (this.ambientMesh) scene.remove(this.ambientMesh);
      if (this.burstMesh) scene.remove(this.burstMesh);
    }
    this.ambientGeo?.dispose();
    this.burstGeo?.dispose();
    this.ambientMat?.dispose();
    this.burstMat?.dispose();
    this.ambientGeo = null;
    this.burstGeo = null;
    this.ambientMat = null;
    this.burstMat = null;
    this.ambientMesh = null;
    this.burstMesh = null;
    this.ambientSlots = [];
    this.burstSlots = [];
  }
}
