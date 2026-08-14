import * as THREE from 'three';
import { ProceduralTextures } from './ProceduralTextures.js';

export class WatchMaterials {
  constructor() {
    this.lumeMode = false;
    this.lumeMaterials = [];
    this.initMaterials();
  }

  initMaterials() {
    // 1. Metals
    this.steelPolished = new THREE.MeshStandardMaterial({
      color: 0xebedf0,
      metalness: 0.95,
      roughness: 0.14,
      envMapIntensity: 1.8
    });

    this.steelBrushed = new THREE.MeshStandardMaterial({
      color: 0xd8dde4,
      metalness: 0.90,
      roughness: 0.38,
      envMapIntensity: 1.3
    });

    this.roseGold = new THREE.MeshStandardMaterial({
      color: 0xdf9e80,
      metalness: 0.95,
      roughness: 0.16,
      envMapIntensity: 1.6
    });

    this.yellowGold = new THREE.MeshStandardMaterial({
      color: 0xdfb758,
      metalness: 0.95,
      roughness: 0.16,
      envMapIntensity: 1.6
    });

    this.titanium = new THREE.MeshStandardMaterial({
      color: 0x7c8694,
      metalness: 0.88,
      roughness: 0.42,
      envMapIntensity: 1.2
    });

    this.blackCeramic = new THREE.MeshPhysicalMaterial({
      color: 0x111418,
      metalness: 0.2,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.6
    });

    this.bronze = new THREE.MeshStandardMaterial({
      color: 0xad7e52,
      metalness: 0.88,
      roughness: 0.38,
      envMapIntensity: 1.3
    });

    // 2. Sapphire Crystal (Double-Domed AR Coated Glass)
    this.sapphireCrystal = new THREE.MeshPhysicalMaterial({
      color: 0xe6f3ff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.02,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      specularColor: 0x60a5fa,
      specularIntensity: 0.9,
      depthWrite: false, // CRITICAL: Never occlude or clip dial/hands underneath
      envMapIntensity: 1.5
    });

    // 3. Dial Material
    this.dialTexture = ProceduralTextures.createDialTexture('#0c1e38', 'sunburst');
    this.dial = new THREE.MeshStandardMaterial({
      map: this.dialTexture,
      metalness: 0.45,
      roughness: 0.35,
      envMapIntensity: 1.5
    });

    // 4. Bezel Material
    this.bezelTexture = ProceduralTextures.createBezelTexture('pepsi');
    this.bezel = new THREE.MeshPhysicalMaterial({
      map: this.bezelTexture,
      metalness: 0.4,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5
    });

    // 5. Super-LumiNova Lume Material
    this.lume = new THREE.MeshStandardMaterial({
      color: 0xdcfce7,
      emissive: 0x000000,
      emissiveIntensity: 0.0,
      roughness: 0.3,
      metalness: 0.1
    });
    this.lumeMaterials.push(this.lume);

    // GMT Hand Red Accent
    this.gmtHandMaterial = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.4,
      roughness: 0.25
    });

    // Seconds Hand Accent
    this.secondsHandMaterial = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.6,
      roughness: 0.2,
      envMapIntensity: 1.4
    });

    // 6. Movement Materials
    this.cotesDeGeneve = ProceduralTextures.createMovementTexture();
    this.movementBridge = new THREE.MeshStandardMaterial({
      map: this.cotesDeGeneve,
      color: 0xdde2ea,
      metalness: 0.92,
      roughness: 0.25,
      envMapIntensity: 1.4
    });

    this.balanceWheel = new THREE.MeshStandardMaterial({
      color: 0xdfb758,
      metalness: 0.95,
      roughness: 0.18,
      envMapIntensity: 1.5
    });

    this.hairspring = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.9,
      roughness: 0.2
    });

    this.rubyJewel = new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c,
      transmission: 0.65,
      roughness: 0.08,
      metalness: 0.1,
      ior: 1.76,
      thickness: 0.8
    });

    this.goldRotor = new THREE.MeshStandardMaterial({
      color: 0xd9a74a,
      metalness: 0.96,
      roughness: 0.2,
      envMapIntensity: 1.6
    });

    // 7. Leather Strap Material
    this.leatherTexture = ProceduralTextures.createLeatherTexture('#2e1a10');
    this.leatherStrap = new THREE.MeshStandardMaterial({
      map: this.leatherTexture,
      roughness: 0.65,
      metalness: 0.08,
      bumpMap: this.leatherTexture,
      bumpScale: 0.04
    });
  }

  setCaseMaterial(type = 'steel') {
    let mat = this.steelPolished;
    if (type === 'rose_gold') mat = this.roseGold;
    else if (type === 'yellow_gold') mat = this.yellowGold;
    else if (type === 'titanium') mat = this.titanium;
    else if (type === 'black_ceramic') mat = this.blackCeramic;
    else if (type === 'bronze') mat = this.bronze;
    return mat;
  }

  setDialColor(colorHex, dialStyle = 'sunburst') {
    if (this.dialTexture) this.dialTexture.dispose();
    this.dialTexture = ProceduralTextures.createDialTexture(colorHex, dialStyle);
    this.dial.map = this.dialTexture;
    this.dial.needsUpdate = true;
  }

  setBezelTheme(theme = 'pepsi') {
    if (this.bezelTexture) this.bezelTexture.dispose();
    this.bezelTexture = ProceduralTextures.createBezelTexture(theme);
    this.bezel.map = this.bezelTexture;
    this.bezel.needsUpdate = true;
  }

  setStrapColor(colorHex) {
    if (this.leatherTexture) this.leatherTexture.dispose();
    this.leatherTexture = ProceduralTextures.createLeatherTexture(colorHex);
    this.leatherStrap.map = this.leatherTexture;
    this.leatherStrap.bumpMap = this.leatherTexture;
    this.leatherStrap.needsUpdate = true;
  }

  setLumeMode(enabled) {
    this.lumeMode = enabled;
    const emissiveColor = enabled ? 0x22c55e : 0x000000;
    const intensity = enabled ? 2.5 : 0.0;

    this.lumeMaterials.forEach(m => {
      m.emissive.setHex(emissiveColor);
      m.emissiveIntensity = intensity;
      m.needsUpdate = true;
    });
  }
}
