import * as THREE from 'three';
import { WatchMaterials } from './WatchMaterials.js';
import { WatchCase } from './WatchCase.js';
import { WatchDial } from './WatchDial.js';
import { WatchHands } from './WatchHands.js';
import { WatchMovement } from './WatchMovement.js';
import { WatchStrap } from './WatchStrap.js';

// Master 3D Luxury Wrist Watch Assembly
export class WatchModel {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'LuxuryWatch';

    this.materials = new WatchMaterials();
    this.watchCase = new WatchCase(this.materials);
    this.watchDial = new WatchDial(this.materials);
    this.watchHands = new WatchHands(this.materials);
    this.watchMovement = new WatchMovement(this.materials);
    this.watchStrap = new WatchStrap(this.materials);

    // Watch Stand / Display Cushion
    this.createDisplayCushion();

    // Assemble all subcomponents
    this.group.add(this.watchCase.group);
    this.group.add(this.watchDial.group);
    this.group.add(this.watchHands.group);
    this.group.add(this.watchMovement.group);
    this.group.add(this.watchStrap.group);

    // Subtle natural slight tilt for luxury showcase
    this.group.rotation.x = 0.12;
  }

  createDisplayCushion() {
    const cushionGeo = new THREE.CylinderGeometry(2.4, 2.4, 3.2, 32);
    cushionGeo.rotateZ(Math.PI / 2);
    const cushionMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      roughness: 0.85,
      metalness: 0.05
    });
    this.cushionMesh = new THREE.Mesh(cushionGeo, cushionMat);
    this.cushionMesh.position.set(0, 0, -3.2);
    this.cushionMesh.visible = false;
    this.group.add(this.cushionMesh);
  }

  // Synchronize 3D watch hands, complications, and mechanical movement
  update(timeEngine, timeSeconds, cameraRotationY = 0) {
    const { t1, t2, angles } = timeEngine.getWatchAngles();

    // 1. Update Hands (Hour, Minute, Smooth Second, GMT Hand, Subdial Hand)
    this.watchHands.updateAngles(angles);

    // 2. Update Date and Day Display Windows
    this.watchDial.updateDateAndDay(t1.day, t1.fullWeekday || 'FRIDAY');

    // 3. Update Mechanical Movement (Oscillating balance wheel & automatic rotor)
    this.watchMovement.update(timeSeconds, cameraRotationY);
  }

  // Customization methods
  setCaseMaterial(type) {
    const mat = this.materials.setCaseMaterial(type);
    this.watchCase.updateCaseMaterial(mat, mat);
    this.watchHands.updateMetalMaterial(mat);
    this.watchDial.updateMetalMaterial(mat);
    this.watchStrap.updateMetalMaterial(mat);
  }

  setDialColor(colorHex, style = 'sunburst') {
    this.materials.setDialColor(colorHex, style);
  }

  setBezelTheme(theme) {
    this.materials.setBezelTheme(theme);
  }

  setStrapType(type) {
    this.watchStrap.setStrapType(type);
  }

  setStrapColor(colorHex) {
    this.materials.setStrapColor(colorHex);
  }

  setLumeMode(enabled) {
    this.materials.setLumeMode(enabled);
  }

  toggleStand(show) {
    if (this.cushionMesh) {
      this.cushionMesh.visible = show;
    }
  }
}
