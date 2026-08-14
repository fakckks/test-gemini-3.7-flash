import * as THREE from 'three';
import { ProceduralTextures } from './ProceduralTextures.js';

// 3D Watch Dial with Applied Indices, Dynamic Date/Day Apertures & Dual-Time Subdial
export class WatchDial {
  constructor(materials) {
    this.materials = materials;
    this.group = new THREE.Group();
    this.group.name = 'WatchDial';

    this.currentDate = -1;
    this.currentDay = '';
    this.dateMesh = null;
    this.dayMesh = null;
    this.appliedIndices = [];

    this.createDial();
  }

  createDial() {
    const metalMat = this.materials.steelPolished;
    const lumeMat = this.materials.lume;

    // --- 1. MAIN DIAL FACE DISK ---
    const dialRadius = 2.82;
    const dialGeo = new THREE.CircleGeometry(dialRadius, 64);
    this.mainDialMesh = new THREE.Mesh(dialGeo, this.materials.dial);
    this.mainDialMesh.position.z = 0.0;
    this.group.add(this.mainDialMesh);

    // Opaque Solid Dial Backplate (isolates movement from front view)
    const dialBackGeo = new THREE.CircleGeometry(dialRadius, 64);
    const dialBack = new THREE.Mesh(dialBackGeo, this.materials.steelBrushed);
    dialBack.rotation.y = Math.PI;
    dialBack.position.z = -0.005;
    this.group.add(dialBack);

    // Chapter Ring / Inner Dial Rim
    const chapterRingGeo = new THREE.RingGeometry(2.76, 2.84, 64);
    const chapterRing = new THREE.Mesh(chapterRingGeo, metalMat);
    chapterRing.position.z = 0.015;
    this.group.add(chapterRing);

    // --- 2. APPLIED 3D POLISHED HOUR INDICES (Faceted Batons with Super-LumiNova) ---
    const markerRadius = 2.22;

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const markerGroup = new THREE.Group();

      if (i === 0) {
        // 12 o'clock: Dual faceted twin batons above the Day window
        const m1 = this.createBatonMarker(0.11, 0.38, 0.04, metalMat, lumeMat);
        m1.position.x = -0.085;
        const m2 = this.createBatonMarker(0.11, 0.38, 0.04, metalMat, lumeMat);
        m2.position.x = 0.085;
        markerGroup.add(m1, m2);
        markerGroup.position.set(0, 2.26, 0.025);
        markerGroup.rotation.z = 0;
      } else if (i === 3) {
        // 3 o'clock: Compact baton positioned outside the date window
        const m = this.createBatonMarker(0.12, 0.22, 0.04, metalMat, lumeMat);
        markerGroup.add(m);
        markerGroup.position.set(2.32, 0, 0.025);
        markerGroup.rotation.z = Math.PI / 2;
      } else if (i === 6) {
        // 6 o'clock: Subtle mini baton below the 24H subdial (no overlap!)
        const m = this.createBatonMarker(0.10, 0.16, 0.04, metalMat, lumeMat);
        markerGroup.add(m);
        markerGroup.position.set(0, -2.42, 0.025);
        markerGroup.rotation.z = Math.PI;
      } else {
        // Standard faceted baton for 1, 2, 4, 5, 7, 8, 9, 10, 11
        const m = this.createBatonMarker(0.12, 0.44, 0.04, metalMat, lumeMat);
        markerGroup.add(m);
        markerGroup.position.set(
          Math.cos(angle) * markerRadius,
          Math.sin(angle) * markerRadius,
          0.025
        );
        markerGroup.rotation.z = angle + Math.PI / 2;
      }

      this.group.add(markerGroup);
      this.appliedIndices.push(markerGroup);
    }

    // --- 3. DATE COMPLICATION APERTURE (at 3 o'clock: x = 1.68, y = 0) ---
    const dateApertureGroup = new THREE.Group();
    dateApertureGroup.position.set(1.68, 0, 0.025);

    // Beveled frame
    const frameShape = new THREE.Shape();
    const fw = 0.58;
    const fh = 0.42;
    const r = 0.03;
    frameShape.moveTo(-fw / 2 + r, -fh / 2);
    frameShape.lineTo(fw / 2 - r, -fh / 2);
    frameShape.quadraticCurveTo(fw / 2, -fh / 2, fw / 2, -fh / 2 + r);
    frameShape.lineTo(fw / 2, fh / 2 - r);
    frameShape.quadraticCurveTo(fw / 2, fh / 2, fw / 2 - r, fh / 2);
    frameShape.lineTo(-fw / 2 + r, fh / 2);
    frameShape.quadraticCurveTo(-fw / 2, fh / 2, -fw / 2, fh / 2 - r);
    frameShape.lineTo(-fw / 2, -fh / 2 + r);
    frameShape.quadraticCurveTo(-fw / 2, -fh / 2, -fw / 2 + r, -fh / 2);

    const holePath = new THREE.Path();
    const iw = 0.46;
    const ih = 0.30;
    holePath.moveTo(-iw / 2, -ih / 2);
    holePath.lineTo(iw / 2, -ih / 2);
    holePath.lineTo(iw / 2, ih / 2);
    holePath.lineTo(-iw / 2, ih / 2);
    holePath.closePath();
    frameShape.holes.push(holePath);

    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01
    });
    const frameMesh = new THREE.Mesh(frameGeo, metalMat);
    frameMesh.position.z = 0.008;
    dateApertureGroup.add(frameMesh);

    // Dynamic Date Number Display Plane
    const { texture: dateTex } = ProceduralTextures.createDateTexture(14);
    this.dateTexture = dateTex;
    const datePlaneGeo = new THREE.PlaneGeometry(0.48, 0.32);
    const dateMat = new THREE.MeshBasicMaterial({
      map: this.dateTexture
    });
    this.dateMesh = new THREE.Mesh(datePlaneGeo, dateMat);
    this.dateMesh.position.z = 0.004;
    dateApertureGroup.add(this.dateMesh);

    this.group.add(dateApertureGroup);

    // --- 4. DAY OF THE WEEK PANORAMIC WINDOW (at 12 o'clock: x = 0, y = 1.62) ---
    const dayApertureGroup = new THREE.Group();
    dayApertureGroup.position.set(0, 1.62, 0.025);

    const dayFrameShape = new THREE.Shape();
    const dw = 1.15;
    const dh = 0.32;
    dayFrameShape.moveTo(-dw / 2 + 0.04, -dh / 2);
    dayFrameShape.lineTo(dw / 2 - 0.04, -dh / 2);
    dayFrameShape.quadraticCurveTo(dw / 2, -dh / 2, dw / 2, -dh / 2 + 0.04);
    dayFrameShape.lineTo(dw / 2, dh / 2 - 0.04);
    dayFrameShape.quadraticCurveTo(dw / 2, dh / 2, dw / 2 - 0.04, dh / 2);
    dayFrameShape.lineTo(-dw / 2 + 0.04, dh / 2);
    dayFrameShape.quadraticCurveTo(-dw / 2, dh / 2, -dw / 2, dh / 2 - 0.04);
    dayFrameShape.lineTo(-dw / 2, -dh / 2 + 0.04);
    dayFrameShape.quadraticCurveTo(-dw / 2, -dh / 2, -dw / 2 + 0.04, -dh / 2);

    const dayHole = new THREE.Path();
    const diw = 1.02;
    const dih = 0.22;
    dayHole.moveTo(-diw / 2, -dih / 2);
    dayHole.lineTo(diw / 2, -dih / 2);
    dayHole.lineTo(diw / 2, dih / 2);
    dayHole.lineTo(-diw / 2, dih / 2);
    dayHole.closePath();
    dayFrameShape.holes.push(dayHole);

    const dayFrameGeo = new THREE.ExtrudeGeometry(dayFrameShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008
    });
    const dayFrameMesh = new THREE.Mesh(dayFrameGeo, metalMat);
    dayFrameMesh.position.z = 0.008;
    dayApertureGroup.add(dayFrameMesh);

    // Dynamic Day Text Display Plane
    const { texture: dayTex } = ProceduralTextures.createDayTexture('FRIDAY');
    this.dayTexture = dayTex;
    const dayPlaneGeo = new THREE.PlaneGeometry(1.04, 0.24);
    const dayMat = new THREE.MeshBasicMaterial({
      map: this.dayTexture
    });
    this.dayMesh = new THREE.Mesh(dayPlaneGeo, dayMat);
    this.dayMesh.position.z = 0.004;
    dayApertureGroup.add(this.dayMesh);

    this.group.add(dayApertureGroup);

    // --- 5. DUAL-TIME 24H SUBDIAL (at 6 o'clock: x = 0, y = -1.15) ---
    const subdialGroup = new THREE.Group();
    subdialGroup.position.set(0, -1.15, 0.028);

    const subdialRadius = 0.94;
    const subdialTex = ProceduralTextures.createDualTimeSubdialTexture();
    const subdialGeo = new THREE.CircleGeometry(subdialRadius, 48);
    const subdialMat = new THREE.MeshStandardMaterial({
      map: subdialTex,
      metalness: 0.45,
      roughness: 0.35,
      envMapIntensity: 1.3
    });
    const subdialMesh = new THREE.Mesh(subdialGeo, subdialMat);
    subdialGroup.add(subdialMesh);

    // Gold surround ring
    const subRingGeo = new THREE.RingGeometry(subdialRadius * 0.96, subdialRadius * 1.03, 48);
    const subRing = new THREE.Mesh(subRingGeo, metalMat);
    subRing.position.z = 0.005;
    subdialGroup.add(subRing);

    this.group.add(subdialGroup);
  }

  createBatonMarker(width, height, depth, metalMat, lumeMat) {
    const group = new THREE.Group();

    // Polished metal frame
    const batonShape = new THREE.Shape();
    batonShape.moveTo(-width / 2, 0);
    batonShape.lineTo(width / 2, 0);
    batonShape.lineTo(width / 2 * 0.85, height);
    batonShape.lineTo(-width / 2 * 0.85, height);
    batonShape.closePath();

    const geo = new THREE.ExtrudeGeometry(batonShape, {
      depth: depth,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01
    });
    const mesh = new THREE.Mesh(geo, metalMat);
    group.add(mesh);

    // Super-LumiNova inlay
    const lumeGeo = new THREE.BoxGeometry(width * 0.55, height * 0.75, depth + 0.008);
    const lumeMesh = new THREE.Mesh(lumeGeo, lumeMat);
    lumeMesh.position.set(0, height * 0.5, depth * 0.52);
    group.add(lumeMesh);

    return group;
  }

  // Update date and day displays
  updateDateAndDay(dateNum, dayName) {
    if (this.currentDate !== dateNum) {
      this.currentDate = dateNum;
      if (this.dateTexture) this.dateTexture.dispose();
      const { texture } = ProceduralTextures.createDateTexture(dateNum);
      this.dateTexture = texture;
      if (this.dateMesh) {
        this.dateMesh.material.map = this.dateTexture;
        this.dateMesh.material.needsUpdate = true;
      }
    }

    if (this.currentDay !== dayName) {
      this.currentDay = dayName;
      if (this.dayTexture) this.dayTexture.dispose();
      const { texture } = ProceduralTextures.createDayTexture(dayName);
      this.dayTexture = texture;
      if (this.dayMesh) {
        this.dayMesh.material.map = this.dayTexture;
        this.dayMesh.material.needsUpdate = true;
      }
    }
  }

  updateMetalMaterial(mat) {
    this.group.traverse(child => {
      if (child.isMesh && child.material === this.materials.steelPolished) {
        child.material = mat;
      }
    });
  }
}
