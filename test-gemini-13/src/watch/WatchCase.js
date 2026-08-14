import * as THREE from 'three';

// 3D Luxury Watch Case, Bezel, Sculpted Lugs, Crown, Pushers & Sapphire Crystal
export class WatchCase {
  constructor(materials) {
    this.materials = materials;
    this.group = new THREE.Group();
    this.group.name = 'WatchCase';

    this.caseMeshes = [];
    this.bezelMesh = null;
    this.crownMesh = null;
    this.cyclopsLens = null;

    this.createCase();
  }

  createCase() {
    const metalMat = this.materials.steelPolished;
    const brushedMat = this.materials.steelBrushed;
    const bezelMat = this.materials.bezel;
    const glassMat = this.materials.sapphireCrystal;

    // --- 1. MAIN CASE MIDDLE BODY (Solid Outer Barrel with Precision Machined Flanks) ---
    const caseRadius = 3.25;
    const innerApertureRadius = 2.78;

    const caseShape = new THREE.Shape();
    caseShape.absarc(0, 0, caseRadius, 0, Math.PI * 2, false);
    const caseHole = new THREE.Path();
    caseHole.absarc(0, 0, innerApertureRadius, 0, Math.PI * 2, true);
    caseShape.holes.push(caseHole);

    const caseGeo = new THREE.ExtrudeGeometry(caseShape, {
      depth: 0.70,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04
    });
    caseGeo.translate(0, 0, -0.48); // Seamless from rear caseback (z = -0.48) to front (z = +0.22)
    const caseBody = new THREE.Mesh(caseGeo, brushedMat);
    this.group.add(caseBody);
    this.caseMeshes.push(caseBody);

    // Polished Chamfered Bevel Ring on outer top edge
    const bevelRingGeo = new THREE.TorusGeometry(caseRadius * 0.98, 0.06, 16, 64);
    const bevelRing = new THREE.Mesh(bevelRingGeo, metalMat);
    bevelRing.position.z = 0.24;
    this.group.add(bevelRing);
    this.caseMeshes.push(bevelRing);

    // --- 2. FOUR SCULPTED INTEGRATED LUGS ---
    const lugPositions = [
      { x: -1.75, y: 3.0, z: -0.15, rotZ: 0.18 },  // Top Left
      { x: 1.75, y: 3.0, z: -0.15, rotZ: -0.18 },  // Top Right
      { x: -1.75, y: -3.0, z: -0.15, rotZ: -0.18 }, // Bottom Left
      { x: 1.75, y: -3.0, z: -0.15, rotZ: 0.18 }   // Bottom Right
    ];

    lugPositions.forEach(pos => {
      const lugShape = new THREE.Shape();
      lugShape.moveTo(-0.35, -0.6);
      lugShape.lineTo(0.35, -0.6);
      lugShape.lineTo(0.24, 0.9);
      lugShape.lineTo(-0.24, 0.9);
      lugShape.closePath();

      const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
        depth: 0.52,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.06,
        bevelThickness: 0.06
      });
      lugGeo.center();
      const lugMesh = new THREE.Mesh(lugGeo, metalMat);
      lugMesh.position.set(pos.x, pos.y, pos.z);
      lugMesh.rotation.z = pos.rotZ;
      lugMesh.rotation.x = pos.y > 0 ? -0.18 : 0.18; // Ergonomic wrist curvature
      this.group.add(lugMesh);
      this.caseMeshes.push(lugMesh);
    });

    // --- 3. ROTATING 24-HOUR BEZEL (Coin-Edge knurled ring + Ceramic Insert) ---
    const bezelGroup = new THREE.Group();
    bezelGroup.name = 'BezelAssembly';

    // Hollow Coin-Edge Ring
    const coinShape = new THREE.Shape();
    coinShape.absarc(0, 0, 3.38, 0, Math.PI * 2, false);
    const coinHole = new THREE.Path();
    coinHole.absarc(0, 0, 2.65, 0, Math.PI * 2, true);
    coinShape.holes.push(coinHole);

    const coinGeo = new THREE.ExtrudeGeometry(coinShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02
    });
    coinGeo.translate(0, 0, 0.14);
    const coinEdgeMesh = new THREE.Mesh(coinGeo, metalMat);
    bezelGroup.add(coinEdgeMesh);
    this.caseMeshes.push(coinEdgeMesh);

    // Bezel Ceramic Insert Ring (with 24H dual-tone texture)
    const insertGeo = new THREE.RingGeometry(2.70, 3.36, 64);
    this.bezelMesh = new THREE.Mesh(insertGeo, bezelMat);
    this.bezelMesh.position.z = 0.31;
    bezelGroup.add(this.bezelMesh);

    this.group.add(bezelGroup);

    // --- 4. DOUBLE-DOMED SAPPHIRE CRYSTAL & CYCLOPS MAGNIFIER ---
    const rSphere = 28.0;
    const thetaLen = Math.asin(2.78 / rSphere);
    const crystalGeo = new THREE.SphereGeometry(rSphere, 48, 24, 0, Math.PI * 2, 0, thetaLen);
    const crystalMesh = new THREE.Mesh(crystalGeo, glassMat);
    crystalMesh.position.z = 0.46 - rSphere;
    crystalMesh.renderOrder = 999;
    this.group.add(crystalMesh);

    // Date Cyclops Magnifying Lens (at 3 o'clock: x = 1.68, y = 0, z = 0.465)
    const cyclopsGeo = new THREE.SphereGeometry(0.48, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.25);
    cyclopsGeo.scale(1.15, 0.85, 0.25);
    this.cyclopsLens = new THREE.Mesh(cyclopsGeo, glassMat);
    this.cyclopsLens.position.set(1.68, 0, 0.465);
    this.cyclopsLens.renderOrder = 1000;
    this.group.add(this.cyclopsLens);

    // --- 5. SCREW-DOWN WINDING CROWN & CROWN GUARDS (at 3 o'clock) ---
    const crownGroup = new THREE.Group();
    crownGroup.position.set(3.48, 0, -0.12);

    // Fluted knurled crown body
    const crownGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.48, 32);
    crownGeo.rotateZ(Math.PI / 2);
    this.crownMesh = new THREE.Mesh(crownGeo, metalMat);
    crownGroup.add(this.crownMesh);
    this.caseMeshes.push(this.crownMesh);

    // Crown embossed brand crest
    const crestGeo = new THREE.SphereGeometry(0.38, 16, 8);
    crestGeo.scale(0.3, 1.0, 1.0);
    const crestMesh = new THREE.Mesh(crestGeo, metalMat);
    crestMesh.position.x = 0.24;
    crownGroup.add(crestMesh);
    this.caseMeshes.push(crestMesh);

    // Crown guards
    const guardGeo = new THREE.BoxGeometry(0.3, 1.2, 0.45);
    const guardMesh = new THREE.Mesh(guardGeo, metalMat);
    guardMesh.position.set(-0.28, 0, 0);
    crownGroup.add(guardMesh);
    this.caseMeshes.push(guardMesh);

    this.group.add(crownGroup);

    // --- 6. TIMEZONE / CHRONO PUSHER BUTTONS (at 2 o'clock & 4 o'clock) ---
    const pushers = [
      { angle: Math.PI * 0.16, yOffset: 1.8 },
      { angle: -Math.PI * 0.16, yOffset: -1.8 }
    ];

    pushers.forEach(p => {
      const pusherGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.35, 20);
      pusherGeo.rotateZ(Math.PI / 2);
      const pusherMesh = new THREE.Mesh(pusherGeo, metalMat);
      pusherMesh.position.set(3.18 * Math.cos(p.angle), 3.18 * Math.sin(p.angle), -0.12);
      pusherMesh.rotation.z = p.angle;
      this.group.add(pusherMesh);
      this.caseMeshes.push(pusherMesh);
    });

    // --- 7. EXHIBITION CASEBACK BEZEL & SAPPHIRE GLASS (on back: z = -0.48) ---
    const casebackBezelGeo = new THREE.RingGeometry(1.85, 3.25, 48);
    const casebackBezel = new THREE.Mesh(casebackBezelGeo, brushedMat);
    casebackBezel.position.z = -0.48;
    casebackBezel.rotation.y = Math.PI;
    this.group.add(casebackBezel);
    this.caseMeshes.push(casebackBezel);

    // Exhibition back sapphire crystal
    const casebackGlassGeo = new THREE.CircleGeometry(1.95, 32);
    const casebackGlass = new THREE.Mesh(casebackGlassGeo, glassMat);
    casebackGlass.position.z = -0.485;
    casebackGlass.rotation.y = Math.PI;
    casebackGlass.renderOrder = 999;
    this.group.add(casebackGlass);
  }

  updateCaseMaterial(polishedMat, brushedMat) {
    this.caseMeshes.forEach(mesh => {
      mesh.material = polishedMat;
    });
  }
}
