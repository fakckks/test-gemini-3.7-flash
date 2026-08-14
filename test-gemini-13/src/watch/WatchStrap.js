import * as THREE from 'three';

// 3D Luxury Watch Strap / Bracelet (Continuous Stitched Alligator Leather & Oyster Steel Bracelet)
export class WatchStrap {
  constructor(materials) {
    this.materials = materials;
    this.group = new THREE.Group();
    this.group.name = 'WatchStrap';

    this.strapType = 'leather';
    this.leatherGroup = new THREE.Group();
    this.steelGroup = new THREE.Group();

    this.group.add(this.leatherGroup);
    this.group.add(this.steelGroup);

    this.createLeatherStrap();
    this.createSteelBracelet();
    this.setStrapType('leather');
  }

  // 1. Seamless Ergonomically Curved Leather Strap with Buckle & Keepers
  createLeatherStrap() {
    const leatherMat = this.materials.leatherStrap;
    const metalMat = this.materials.steelPolished;

    const strapWidth = 2.35;
    const strapThickness = 0.32;
    const strapShape = new THREE.Shape();
    strapShape.moveTo(-strapWidth / 2, -strapThickness / 2);
    strapShape.lineTo(strapWidth / 2, -strapThickness / 2);
    strapShape.lineTo(strapWidth / 2 * 0.92, strapThickness / 2);
    strapShape.lineTo(-strapWidth / 2 * 0.92, strapThickness / 2);
    strapShape.closePath();

    // Top Strap (12 o'clock side, connects to buckle)
    const topCurvePoints = [
      new THREE.Vector3(0, 2.85, -0.15),
      new THREE.Vector3(0, 3.8, -0.45),
      new THREE.Vector3(0, 4.65, -1.35),
      new THREE.Vector3(0, 4.65, -2.65),
      new THREE.Vector3(0, 3.75, -3.75),
      new THREE.Vector3(0, 2.15, -4.35),
      new THREE.Vector3(0, 0.45, -4.42)
    ];
    const topCurve = new THREE.CatmullRomCurve3(topCurvePoints);

    const topGeo = new THREE.ExtrudeGeometry(strapShape, {
      steps: 40,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      extrudePath: topCurve
    });
    const topStrapMesh = new THREE.Mesh(topGeo, leatherMat);
    this.leatherGroup.add(topStrapMesh);

    // Bottom Strap (6 o'clock side, long tail passing through buckle & keepers)
    const bottomCurvePoints = [
      new THREE.Vector3(0, -2.85, -0.15),
      new THREE.Vector3(0, -3.8, -0.45),
      new THREE.Vector3(0, -4.65, -1.35),
      new THREE.Vector3(0, -4.65, -2.65),
      new THREE.Vector3(0, -3.75, -3.75),
      new THREE.Vector3(0, -2.15, -4.35),
      new THREE.Vector3(0, -0.45, -4.42),
      new THREE.Vector3(0, 0.5, -4.52),
      new THREE.Vector3(0, 1.6, -4.55),
      new THREE.Vector3(0, 2.6, -4.42)
    ];
    const bottomCurve = new THREE.CatmullRomCurve3(bottomCurvePoints);

    const bottomGeo = new THREE.ExtrudeGeometry(strapShape, {
      steps: 50,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      extrudePath: bottomCurve
    });
    const bottomStrapMesh = new THREE.Mesh(bottomGeo, leatherMat);
    this.leatherGroup.add(bottomStrapMesh);

    // Tang Buckle directly attached at the top strap end (y = 0.45, z = -4.42)
    const buckleGroup = new THREE.Group();
    buckleGroup.position.set(0, 0.42, -4.42);
    buckleGroup.rotation.x = Math.PI / 2;

    // Buckle Frame
    const buckleFrameGeo = new THREE.TorusGeometry(1.32, 0.12, 16, 32);
    buckleFrameGeo.scale(1.0, 0.45, 1.0);
    const buckleFrame = new THREE.Mesh(buckleFrameGeo, metalMat);
    buckleGroup.add(buckleFrame);

    // Buckle Pin / Tongue
    const pinGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.25, 12);
    pinGeo.rotateZ(Math.PI / 2);
    const pinMesh = new THREE.Mesh(pinGeo, metalMat);
    pinMesh.position.set(0, 0.08, 0);
    buckleGroup.add(pinMesh);

    this.leatherGroup.add(buckleGroup);

    // Leather Keeper Loops encircling the overlapping strap tail
    // Keeper 1 (Fixed Keeper near buckle)
    const keeper1Geo = new THREE.TorusGeometry(1.36, 0.14, 8, 24);
    keeper1Geo.scale(1.0, 0.48, 1.0);
    const keeper1 = new THREE.Mesh(keeper1Geo, leatherMat);
    keeper1.position.set(0, -0.15, -4.46);
    keeper1.rotation.x = Math.PI / 2;
    this.leatherGroup.add(keeper1);

    // Keeper 2 (Floating Keeper along the tail)
    const keeper2Geo = new THREE.TorusGeometry(1.36, 0.14, 8, 24);
    keeper2Geo.scale(1.0, 0.48, 1.0);
    const keeper2 = new THREE.Mesh(keeper2Geo, leatherMat);
    keeper2.position.set(0, 1.4, -4.52);
    keeper2.rotation.x = Math.PI / 2;
    this.leatherGroup.add(keeper2);
  }

  // 2. Seamless Stainless Steel 3-Link Oyster Bracelet
  createSteelBracelet() {
    const metalMat = this.materials.steelPolished;
    const brushedMat = this.materials.steelBrushed;

    const numLinks = 18;
    for (let i = 0; i <= numLinks; i++) {
      const t = i / numLinks;
      const angle = t * Math.PI * 0.96;
      const rY = 4.2;
      const rZ = 2.2;

      // Top links
      const yTop = 2.85 * (1 - t) + (Math.sin(angle) * rY + (1 - t) * 2.85) * t;
      const zTop = -0.2 - (1 - Math.cos(angle)) * rZ;

      const linkTop = this.createOysterLink(brushedMat, metalMat);
      linkTop.position.set(0, yTop, zTop);
      linkTop.rotation.x = -angle * 0.95;
      this.steelGroup.add(linkTop);

      // Bottom links
      const yBot = -yTop;
      const zBot = zTop;

      const linkBot = this.createOysterLink(brushedMat, metalMat);
      linkBot.position.set(0, yBot, zBot);
      linkBot.rotation.x = angle * 0.95;
      this.steelGroup.add(linkBot);
    }

    // Folding Clasp seamlessly joining top and bottom rows
    const claspGeo = new THREE.BoxGeometry(2.35, 1.6, 0.28);
    const claspMesh = new THREE.Mesh(claspGeo, brushedMat);
    claspMesh.position.set(0, 0, -4.55);
    this.steelGroup.add(claspMesh);
  }

  createOysterLink(brushedMat, polishedMat) {
    const linkGroup = new THREE.Group();

    // Center polished link
    const centerLinkGeo = new THREE.BoxGeometry(1.0, 0.42, 0.22);
    const centerMesh = new THREE.Mesh(centerLinkGeo, polishedMat);
    linkGroup.add(centerMesh);

    // Left and Right satin brushed links
    const sideLinkGeo = new THREE.BoxGeometry(0.65, 0.45, 0.2);
    const leftMesh = new THREE.Mesh(sideLinkGeo, brushedMat);
    leftMesh.position.x = -0.85;
    const rightMesh = new THREE.Mesh(sideLinkGeo, brushedMat);
    rightMesh.position.x = 0.85;

    linkGroup.add(leftMesh, rightMesh);
    return linkGroup;
  }

  setStrapType(type = 'leather') {
    this.strapType = type;
    this.leatherGroup.visible = type === 'leather';
    this.steelGroup.visible = type === 'steel';
  }

  updateMetalMaterial(mat) {
    this.steelGroup.traverse(child => {
      if (child.isMesh) {
        child.material = mat;
      }
    });
  }
}
