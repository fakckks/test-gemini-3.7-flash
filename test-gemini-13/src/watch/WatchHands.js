import * as THREE from 'three';

// 3D Luxury Watch Hands (Faceted Sword Hour, Minute, Needle Sweep Seconds, Red GMT Arrow, Subdial Hand)
export class WatchHands {
  constructor(materials) {
    this.materials = materials;
    this.group = new THREE.Group();
    this.group.name = 'WatchHands';

    this.hourHand = null;
    this.minuteHand = null;
    this.secondHand = null;
    this.gmtHand = null;
    this.subdialHand = null;

    this.createHands();
  }

  createHands() {
    const metalMat = this.materials.steelPolished;
    const lumeMat = this.materials.lume;
    const gmtMat = this.materials.gmtHandMaterial;
    const secMat = this.materials.secondsHandMaterial;

    // --- 1. HOUR HAND (Slender Diamond-Faceted Sword Hand) ---
    this.hourHand = new THREE.Group();
    this.hourHand.name = 'HourHand';

    // Blade shape extending forward from pivot (0, 0)
    const hourShape = new THREE.Shape();
    hourShape.moveTo(-0.11, 0.05);
    hourShape.lineTo(-0.13, 0.35);
    hourShape.lineTo(-0.07, 1.45);
    hourShape.lineTo(0, 1.75); // Tip
    hourShape.lineTo(0.07, 1.45);
    hourShape.lineTo(0.13, 0.35);
    hourShape.lineTo(0.11, 0.05);
    hourShape.absarc(0, 0, 0.12, 0.3, Math.PI - 0.3, true);
    hourShape.closePath();

    const hourGeo = new THREE.ExtrudeGeometry(hourShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.012
    });
    const hourMesh = new THREE.Mesh(hourGeo, metalMat);
    hourMesh.position.z = -0.018;
    this.hourHand.add(hourMesh);

    // Luminous inlay strip along the spine
    const hourLumeGeo = new THREE.BoxGeometry(0.065, 0.95, 0.04);
    const hourLume = new THREE.Mesh(hourLumeGeo, lumeMat);
    hourLume.position.set(0, 0.92, 0.006);
    this.hourHand.add(hourLume);
    this.materials.lumeMaterials.push(lumeMat);

    this.hourHand.position.z = 0.12;
    this.group.add(this.hourHand);

    // --- 2. GMT 24-HOUR HAND (Slender Red Arrow Hand for Dual Time T2) ---
    this.gmtHand = new THREE.Group();
    this.gmtHand.name = 'GMTHand';

    // Thin needle stem from center to arrow
    const gmtStemGeo = new THREE.CylinderGeometry(0.016, 0.016, 2.1, 8);
    gmtStemGeo.translate(0, 1.05, 0);
    const gmtStem = new THREE.Mesh(gmtStemGeo, metalMat);
    this.gmtHand.add(gmtStem);

    // Red Arrowhead
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(0, 2.52);
    arrowShape.lineTo(0.20, 2.10);
    arrowShape.lineTo(0.07, 2.16);
    arrowShape.lineTo(-0.07, 2.16);
    arrowShape.lineTo(-0.20, 2.10);
    arrowShape.closePath();

    const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008
    });
    arrowGeo.translate(0, 0, -0.015);
    const arrowMesh = new THREE.Mesh(arrowGeo, gmtMat);
    this.gmtHand.add(arrowMesh);

    // Arrowhead Luminous Pip
    const gmtLumeGeo = new THREE.ConeGeometry(0.065, 0.22, 12);
    const gmtLume = new THREE.Mesh(gmtLumeGeo, lumeMat);
    gmtLume.position.set(0, 2.34, 0.012);
    this.gmtHand.add(gmtLume);

    this.gmtHand.position.z = 0.16;
    this.group.add(this.gmtHand);

    // --- 3. MINUTE HAND (Longer Diamond-Faceted Sword Hand) ---
    this.minuteHand = new THREE.Group();
    this.minuteHand.name = 'MinuteHand';

    const minuteShape = new THREE.Shape();
    minuteShape.moveTo(-0.09, 0.05);
    minuteShape.lineTo(-0.11, 0.40);
    minuteShape.lineTo(-0.055, 2.05);
    minuteShape.lineTo(0, 2.45); // Tip reaching minute track
    minuteShape.lineTo(0.055, 2.05);
    minuteShape.lineTo(0.11, 0.40);
    minuteShape.lineTo(0.09, 0.05);
    minuteShape.absarc(0, 0, 0.11, 0.3, Math.PI - 0.3, true);
    minuteShape.closePath();

    const minuteGeo = new THREE.ExtrudeGeometry(minuteShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.012
    });
    const minuteMesh = new THREE.Mesh(minuteGeo, metalMat);
    minuteMesh.position.z = -0.018;
    this.minuteHand.add(minuteMesh);

    // Luminous inlay strip along the minute hand
    const minLumeGeo = new THREE.BoxGeometry(0.055, 1.45, 0.04);
    const minLume = new THREE.Mesh(minLumeGeo, lumeMat);
    minLume.position.set(0, 1.30, 0.006);
    this.minuteHand.add(minLume);

    this.minuteHand.position.z = 0.21;
    this.group.add(this.minuteHand);

    // --- 4. SECONDS HAND (Ultra-Slim Crimson Sweep Needle with Lollipop & Counterweight) ---
    this.secondHand = new THREE.Group();
    this.secondHand.name = 'SecondHand';

    // Main forward needle (y: 0 to 2.55)
    const needleGeo = new THREE.CylinderGeometry(0.01, 0.015, 2.55, 8);
    needleGeo.translate(0, 1.275, 0);
    const needleMesh = new THREE.Mesh(needleGeo, secMat);
    this.secondHand.add(needleMesh);

    // Slender counter-tail (y: 0 to -0.55)
    const tailGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.55, 8);
    tailGeo.translate(0, -0.275, 0);
    const tailMesh = new THREE.Mesh(tailGeo, secMat);
    this.secondHand.add(tailMesh);

    // Small counterweight round disc at y = -0.45
    const counterGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.025, 16);
    counterGeo.rotateX(Math.PI / 2);
    const counterMesh = new THREE.Mesh(counterGeo, secMat);
    counterMesh.position.y = -0.45;
    this.secondHand.add(counterMesh);

    // Luminous Lollipop Disc near tip at y = 1.70
    const lollipopGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.025, 16);
    lollipopGeo.rotateX(Math.PI / 2);
    const lollipopMesh = new THREE.Mesh(lollipopGeo, secMat);
    lollipopMesh.position.y = 1.70;
    this.secondHand.add(lollipopMesh);

    const lolliLumeGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.035, 16);
    lolliLumeGeo.rotateX(Math.PI / 2);
    const lolliLume = new THREE.Mesh(lolliLumeGeo, lumeMat);
    lolliLume.position.y = 1.70;
    this.secondHand.add(lolliLume);

    this.secondHand.position.z = 0.26;
    this.group.add(this.secondHand);

    // --- 5. CENTER PINION CAP ---
    const pinionGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.12, 24);
    pinionGeo.rotateX(Math.PI / 2);
    const pinionCap = new THREE.Mesh(pinionGeo, metalMat);
    pinionCap.position.z = 0.22;
    this.group.add(pinionCap);

    const pinionTopGeo = new THREE.SphereGeometry(0.055, 16, 8);
    const pinionTop = new THREE.Mesh(pinionTopGeo, secMat);
    pinionTop.position.z = 0.28;
    this.group.add(pinionTop);

    // --- 6. SUBDIAL DUAL-TIME HAND (at 6 o'clock: y = -1.15) ---
    this.subdialHand = new THREE.Group();
    this.subdialHand.name = 'SubdialHand';

    const subHandShape = new THREE.Shape();
    subHandShape.moveTo(-0.025, 0.02);
    subHandShape.lineTo(-0.015, 0.65);
    subHandShape.lineTo(0, 0.78);
    subHandShape.lineTo(0.015, 0.65);
    subHandShape.lineTo(0.025, 0.02);
    subHandShape.closePath();

    const subHandGeo = new THREE.ExtrudeGeometry(subHandShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.006,
      bevelThickness: 0.006
    });
    const subHandMesh = new THREE.Mesh(subHandGeo, gmtMat);
    this.subdialHand.add(subHandMesh);

    const subPinionGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16);
    subPinionGeo.rotateX(Math.PI / 2);
    const subPinion = new THREE.Mesh(subPinionGeo, metalMat);
    this.subdialHand.add(subPinion);

    this.subdialHand.position.set(0, -1.15, 0.05);
    this.group.add(this.subdialHand);
  }

  // Update hands based on calculated angles (radians, clockwise)
  updateAngles(angles) {
    if (this.hourHand) {
      this.hourHand.rotation.z = -angles.hour;
    }
    if (this.minuteHand) {
      this.minuteHand.rotation.z = -angles.minute;
    }
    if (this.secondHand) {
      this.secondHand.rotation.z = -angles.second;
    }
    if (this.gmtHand) {
      this.gmtHand.rotation.z = -angles.gmt;
    }
    if (this.subdialHand) {
      this.subdialHand.rotation.z = -angles.subdialHour;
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
