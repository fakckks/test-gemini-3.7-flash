import * as THREE from 'three';

// 3D Exhibition Caseback & Moving Mechanical Caliber (Balance Wheel, Hairspring, Gears & Rotor)
// Positioned strictly inside the exhibition caseback on the REAR side (negative Z)
export class WatchMovement {
  constructor(materials) {
    this.materials = materials;
    this.group = new THREE.Group();
    this.group.name = 'WatchMovement';

    this.balanceWheel = null;
    this.hairspring = null;
    this.rotor = null;
    this.escapeWheel = null;
    this.rotorVelocity = 0;
    this.rotorAngle = 0;

    this.createMovement();
  }

  createMovement() {
    const metalMat = this.materials.steelPolished;
    const bridgeMat = this.materials.movementBridge;
    const goldMat = this.materials.balanceWheel;
    const rotorMat = this.materials.goldRotor;
    const rubyMat = this.materials.rubyJewel;
    const blueMat = this.materials.hairspring;

    // Movement Caliber Base Mainplate (z = -0.18, facing backwards)
    const mainplateGeo = new THREE.CircleGeometry(2.7, 48);
    const mainplate = new THREE.Mesh(mainplateGeo, bridgeMat);
    mainplate.position.z = -0.18;
    mainplate.rotation.y = Math.PI; // Face rear caseback
    this.group.add(mainplate);

    // --- 1. BALANCE WHEEL ASSEMBLY (Oscillating at 4 Hz) ---
    const balanceGroup = new THREE.Group();
    balanceGroup.position.set(-1.1, 0.7, -0.22);
    balanceGroup.rotation.y = Math.PI;

    // Balance wheel gold rim
    const balanceRimGeo = new THREE.TorusGeometry(0.65, 0.04, 16, 32);
    this.balanceWheel = new THREE.Mesh(balanceRimGeo, goldMat);
    
    // Balance wheel arms (3 arms)
    for (let i = 0; i < 3; i++) {
      const armAngle = (i / 3) * Math.PI * 2;
      const armGeo = new THREE.BoxGeometry(0.65, 0.03, 0.02);
      armGeo.translate(0.32, 0, 0);
      const armMesh = new THREE.Mesh(armGeo, goldMat);
      armMesh.rotation.z = armAngle;
      this.balanceWheel.add(armMesh);
    }
    balanceGroup.add(this.balanceWheel);

    // Balance Cock Bridge
    const bridgeShape = new THREE.Shape();
    bridgeShape.moveTo(0, 0);
    bridgeShape.lineTo(0.9, 0.3);
    bridgeShape.lineTo(1.2, -0.2);
    bridgeShape.lineTo(0.4, -0.6);
    bridgeShape.closePath();
    const bridgeGeo = new THREE.ExtrudeGeometry(bridgeShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015 });
    const bridgeMesh = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridgeMesh.position.set(-0.2, 0, -0.04);
    balanceGroup.add(bridgeMesh);

    // Ruby jewel at balance pivot
    const rubyGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16);
    rubyGeo.rotateX(Math.PI / 2);
    const rubyMesh = new THREE.Mesh(rubyGeo, rubyMat);
    rubyMesh.position.set(0, 0, -0.06);
    balanceGroup.add(rubyMesh);

    this.group.add(balanceGroup);

    // --- 2. ESCAPEMENT & GEAR TRAIN ---
    const gear1Geo = new THREE.CylinderGeometry(0.55, 0.55, 0.03, 24);
    gear1Geo.rotateX(Math.PI / 2);
    this.escapeWheel = new THREE.Mesh(gear1Geo, goldMat);
    this.escapeWheel.position.set(-0.35, 1.25, -0.22);
    this.group.add(this.escapeWheel);

    // Additional Ruby Jewels & Screws on the rear bridge
    const jewelPositions = [
      [-0.35, 1.25],
      [0.85, 0.65],
      [0.9, -0.7],
      [-0.8, -0.85]
    ];
    jewelPositions.forEach(([x, y]) => {
      const j = new THREE.Mesh(rubyGeo, rubyMat);
      j.position.set(x, y, -0.22);
      this.group.add(j);

      const chatonGeo = new THREE.RingGeometry(0.09, 0.16, 16);
      const chaton = new THREE.Mesh(chatonGeo, goldMat);
      chaton.position.set(x, y, -0.225);
      chaton.rotation.y = Math.PI;
      this.group.add(chaton);

      const screwGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.03, 16);
      screwGeo.rotateX(Math.PI / 2);
      const screw = new THREE.Mesh(screwGeo, blueMat);
      screw.position.set(x + 0.22, y + 0.12, -0.22);
      this.group.add(screw);
    });

    // --- 3. AUTOMATIC WINDING ROTOR (Semi-circular oscillating gold mass on rear side) ---
    this.rotor = new THREE.Group();
    this.rotor.position.set(0, 0, -0.34);
    this.rotor.rotation.y = Math.PI; // Face rear exhibition back

    const rotorShape = new THREE.Shape();
    rotorShape.absarc(0, 0, 2.55, 0, Math.PI, false);
    rotorShape.lineTo(0.5, 0);
    rotorShape.absarc(0, 0, 0.5, 0, Math.PI, true);
    rotorShape.closePath();

    const rotorGeo = new THREE.ExtrudeGeometry(rotorShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.02,
      bevelThickness: 0.015
    });
    const rotorMesh = new THREE.Mesh(rotorGeo, rotorMat);
    this.rotor.add(rotorMesh);

    // Center ball-bearing cap
    const bearingGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.08, 24);
    bearingGeo.rotateX(Math.PI / 2);
    const bearingMesh = new THREE.Mesh(bearingGeo, metalMat);
    bearingMesh.position.z = 0.03;
    this.rotor.add(bearingMesh);

    this.group.add(this.rotor);
  }

  // Animate balance wheel oscillation & automatic rotor dynamics
  update(timeSeconds, cameraRotationY = 0) {
    // 4 Hz oscillation = 8 direction shifts per second
    const freq = 4.0 * Math.PI * 2;
    const amplitude = 0.95;
    if (this.balanceWheel) {
      this.balanceWheel.rotation.z = Math.sin(timeSeconds * freq) * amplitude;
    }

    if (this.escapeWheel) {
      this.escapeWheel.rotation.z += 0.04;
    }

    // Rotor physics simulation responding to gravity / wrist movement
    if (this.rotor) {
      const targetRotorAngle = Math.PI * 1.5 + Math.sin(timeSeconds * 1.5) * 0.4 + cameraRotationY * 0.5;
      const angleDiff = targetRotorAngle - this.rotorAngle;
      this.rotorVelocity += angleDiff * 0.08;
      this.rotorVelocity *= 0.88;
      this.rotorAngle += this.rotorVelocity;
      this.rotor.rotation.z = this.rotorAngle;
    }
  }
}
