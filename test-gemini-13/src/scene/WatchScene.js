import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// 3D Scene Environment, Camera Presets, Studio Lighting Rigs & Renderer
export class WatchScene {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.width = canvasContainer.clientWidth || window.innerWidth;
    this.height = canvasContainer.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.camera = null;
    this.renderer = null;
    this.controls = null;

    this.lights = {};
    this.lightMode = 'boutique';
    this.isAutoRotating = false;

    // Camera animation state
    this.targetCamPos = new THREE.Vector3(0, 0, 9.5);
    this.targetLookAt = new THREE.Vector3(0, 0, 0);
    this.camLerpSpeed = 0.05;
    this.isLerpingCamera = false;

    this.initRenderer();
    this.initCamera();
    this.initEnvironment();
    this.initLights();

    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.container.appendChild(this.renderer.domElement);
  }

  initCamera() {
    // 38° FOV gives an authentic horology macro prime lens aesthetic
    this.camera = new THREE.PerspectiveCamera(38, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, -0.5, 9.8);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 22.0;
    this.controls.target.set(0, 0, 0);
  }

  initEnvironment() {
    // Generate high-resolution procedural Studio HDRI gradient for metallic specular reflections
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x060912);

    // Studio softbox light panels in environment
    const softboxGeo = new THREE.PlaneGeometry(10, 10);
    const softboxMat1 = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const softbox1 = new THREE.Mesh(softboxGeo, softboxMat1);
    softbox1.position.set(0, 8, 4);
    softbox1.rotation.x = Math.PI / 2;
    envScene.add(softbox1);

    const softboxMat2 = new THREE.MeshBasicMaterial({ color: 0xe0ecff });
    const softbox2 = new THREE.Mesh(softboxGeo, softboxMat2);
    softbox2.position.set(-8, 2, 6);
    softbox2.rotation.y = Math.PI / 3;
    envScene.add(softbox2);

    const softboxMat3 = new THREE.MeshBasicMaterial({ color: 0xffeedd });
    const softbox3 = new THREE.Mesh(softboxGeo, softboxMat3);
    softbox3.position.set(8, -2, 6);
    softbox3.rotation.y = -Math.PI / 3;
    envScene.add(softbox3);

    const envMap = pmremGenerator.fromScene(envScene).texture;
    this.scene.environment = envMap;
    pmremGenerator.dispose();
  }

  initLights() {
    this.lightGroup = new THREE.Group();
    this.scene.add(this.lightGroup);

    // 1. Ambient Light
    this.lights.ambient = new THREE.AmbientLight(0xffffff, 0.7);
    this.lightGroup.add(this.lights.ambient);

    // 2. Main Key Spotlight (Top Front Right)
    this.lights.key = new THREE.DirectionalLight(0xfff8f0, 2.4);
    this.lights.key.position.set(5, 7, 8);
    this.lights.key.castShadow = true;
    this.lightGroup.add(this.lights.key);

    // 3. Fill Light (Soft Cool Left)
    this.lights.fill = new THREE.DirectionalLight(0xdbeafe, 1.4);
    this.lights.fill.position.set(-6, -2, 6);
    this.lightGroup.add(this.lights.fill);

    // 4. Back / Rim Light (Edge definition)
    this.lights.rim = new THREE.DirectionalLight(0xffffff, 1.8);
    this.lights.rim.position.set(0, 5, -8);
    this.lightGroup.add(this.lights.rim);

    // 5. Crown Highlight Point Light
    this.lights.crown = new THREE.PointLight(0xffeedd, 1.5, 12);
    this.lights.crown.position.set(5, 0, 2);
    this.lightGroup.add(this.lights.crown);
  }

  setLightingMode(mode) {
    this.lightMode = mode;

    if (mode === 'boutique') {
      this.renderer.toneMappingExposure = 1.25;
      this.lights.ambient.intensity = 0.7;
      this.lights.ambient.color.setHex(0xffffff);
      this.lights.key.intensity = 2.4;
      this.lights.key.color.setHex(0xfff8f0);
      this.lights.fill.intensity = 1.4;
      this.lights.fill.color.setHex(0xdbeafe);
      this.lights.rim.intensity = 1.8;
    } else if (mode === 'studio') {
      this.renderer.toneMappingExposure = 1.15;
      this.lights.ambient.intensity = 0.9;
      this.lights.ambient.color.setHex(0xffffff);
      this.lights.key.intensity = 2.0;
      this.lights.key.color.setHex(0xffffff);
      this.lights.fill.intensity = 1.6;
      this.lights.fill.color.setHex(0xf1f5f9);
      this.lights.rim.intensity = 1.5;
    } else if (mode === 'golden') {
      this.renderer.toneMappingExposure = 1.35;
      this.lights.ambient.intensity = 0.5;
      this.lights.ambient.color.setHex(0xfeeddc);
      this.lights.key.intensity = 3.2;
      this.lights.key.color.setHex(0xfbbf24);
      this.lights.fill.intensity = 1.2;
      this.lights.fill.color.setHex(0xf97316);
      this.lights.rim.intensity = 2.2;
    } else if (mode === 'cyber') {
      this.renderer.toneMappingExposure = 1.4;
      this.lights.ambient.intensity = 0.3;
      this.lights.key.intensity = 2.8;
      this.lights.key.color.setHex(0x06b6d4); // Cyan
      this.lights.fill.intensity = 2.2;
      this.lights.fill.color.setHex(0xec4899); // Magenta
      this.lights.rim.intensity = 2.5;
    } else if (mode === 'lume') {
      // Dark room mode for glowing Super-LumiNova
      this.renderer.toneMappingExposure = 0.7;
      this.lights.ambient.intensity = 0.08;
      this.lights.key.intensity = 0.15;
      this.lights.fill.intensity = 0.08;
      this.lights.rim.intensity = 0.2;
      this.lights.crown.intensity = 0.1;
    }
  }

  // Smooth Camera Presets
  setCameraPreset(preset) {
    this.isLerpingCamera = true;

    switch (preset) {
      case 'front':
        this.targetCamPos.set(0, -0.2, 9.2);
        this.targetLookAt.set(0, 0, 0);
        break;
      case 'wrist':
        this.targetCamPos.set(3.2, -4.6, 7.8);
        this.targetLookAt.set(0, -0.4, 0);
        break;
      case 'crown':
        this.targetCamPos.set(7.5, 0.4, 3.2);
        this.targetLookAt.set(1.5, 0, 0);
        break;
      case 'caseback':
        this.targetCamPos.set(0.2, 2.5, -9.2);
        this.targetLookAt.set(0, 0, -0.2);
        break;
      case 'dial_macro':
        this.targetCamPos.set(0.6, 0.4, 5.2);
        this.targetLookAt.set(0.3, 0.2, 0);
        break;
      default:
        this.targetCamPos.set(0, -0.5, 9.8);
        this.targetLookAt.set(0, 0, 0);
    }
  }

  toggleAutoRotate(enable) {
    this.isAutoRotating = enable !== undefined ? enable : !this.isAutoRotating;
    this.controls.autoRotate = this.isAutoRotating;
    this.controls.autoRotateSpeed = 1.2;
    return this.isAutoRotating;
  }

  onWindowResize() {
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
  }

  update() {
    if (this.isLerpingCamera) {
      this.camera.position.lerp(this.targetCamPos, this.camLerpSpeed);
      this.controls.target.lerp(this.targetLookAt, this.camLerpSpeed);

      if (this.camera.position.distanceTo(this.targetCamPos) < 0.05) {
        this.camera.position.copy(this.targetCamPos);
        this.controls.target.copy(this.targetLookAt);
        this.isLerpingCamera = false;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
