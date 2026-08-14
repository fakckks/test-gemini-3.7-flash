/**
 * Apex Archer - Main 3D Engine & Game Controller
 */
class ApexArcherGame {
  constructor() {
    this.canvas = document.getElementById('renderCanvas');
    this.container = document.getElementById('game-container');

    // Game States
    this.STATE_MENU = 0;
    this.STATE_COUNTDOWN = 1;
    this.STATE_PLAYING = 2;
    this.STATE_VICTORY = 3;
    this.gameState = this.STATE_MENU;

    // Player & Aiming
    this.yaw = 0;
    this.pitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.mouseSensitivity = 0.0022;
    this.isPointerLocked = false;

    // Bow Mechanics
    this.isDrawing = false;
    this.drawStartTime = 0;
    this.drawPower = 0; // 0.0 to 1.0
    this.maxDrawTime = 0.85; // seconds to reach 100%
    this.minArrowSpeed = 22; // m/s
    this.maxArrowSpeed = 68; // m/s
    this.trajectoryHelperEnabled = false;

    // Speedrun Tracking
    this.speedrunStartTime = 0;
    this.speedrunEndTime = 0;
    this.elapsedTime = 0;
    this.arrowsFired = 0;
    this.totalScore = 0;
    this.bullseyeCount = 0;
    this.playerName = 'Archer';

    // Entities
    this.activeArrows = [];
    this.confettiParticles = [];

    // Initialize systems
    this.initThree();
    this.buildEnvironment();
    this.buildBowAndArrow();
    this.targetsManager = new TargetsManager(this.scene);
    this.targetsManager.createTargets();

    this.initEventHandlers();
    this.initUI();
    this.updateWindUI();

    // Start Animation Loop
    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // =========================================================================
  // Three.js Scene, Camera, Lighting & Renderer Setup
  // =========================================================================
  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x76a5af);
    this.scene.fog = new THREE.FogExp2(0x76a5af, 0.008);

    this.camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.1,
      500
    );
    this.camera.position.set(0, 1.7, 0); // Archer standing height 1.7m

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xdff0ea, 0.6);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xb1e1ff, 0x3d5a36, 0.5);
    this.scene.add(hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffae0, 1.1);
    this.sunLight.position.set(40, 70, 30);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 200;
    this.sunLight.shadow.camera.left = -50;
    this.sunLight.shadow.camera.right = 50;
    this.sunLight.shadow.camera.top = 50;
    this.sunLight.shadow.camera.bottom = -50;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
  }

  // =========================================================================
  // Environment, Archery Range, Terrain & Scenery
  // =========================================================================
  buildEnvironment() {
    // 1. Terrain Grass Ground
    const grassCanvas = document.createElement('canvas');
    grassCanvas.width = 512;
    grassCanvas.height = 512;
    const gctx = grassCanvas.getContext('2d');
    gctx.fillStyle = '#2d5a27';
    gctx.fillRect(0, 0, 512, 512);

    // Subtle grass texture noise
    for (let i = 0; i < 4000; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      const shade = Math.random() > 0.5 ? '#366e2f' : '#234a1e';
      gctx.fillStyle = shade;
      gctx.fillRect(gx, gy, 2, 4);
    }
    const grassTex = new THREE.CanvasTexture(grassCanvas);
    grassTex.wrapS = THREE.RepeatWrapping;
    grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(40, 40);

    const groundGeo = new THREE.PlaneGeometry(300, 300);
    const groundMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.9,
      metalness: 0.05
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Shooting Range Platform
    const platformGeo = new THREE.BoxGeometry(10, 0.15, 6);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a3424, roughness: 0.8 });
    const platform = new THREE.Mesh(platformGeo, woodMat);
    platform.position.set(0, 0.075, 0);
    platform.receiveShadow = true;
    this.scene.add(platform);

    // 3. Range Distance Lane Lines (White Chalk)
    const chalkMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 });
    const laneLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 80), chalkMat);
    laneLeft.rotation.x = -Math.PI / 2;
    laneLeft.position.set(-18, 0.01, -40);
    this.scene.add(laneLeft);

    const laneRight = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 80), chalkMat);
    laneRight.rotation.x = -Math.PI / 2;
    laneRight.position.set(18, 0.01, -40);
    this.scene.add(laneRight);

    // 4. Distant Pine Trees & Hills
    this.createRangeTrees();

    // 5. Wind Flags (Fluttering ribbons indicating wind)
    this.createWindFlags();

    // 6. Trajectory Line
    this.trajectoryGeo = new THREE.BufferGeometry();
    const maxTrajPoints = 40;
    const trajPositions = new Float32Array(maxTrajPoints * 3);
    this.trajectoryGeo.setAttribute('position', new THREE.BufferAttribute(trajPositions, 3));
    const trajMat = new THREE.LineDashedMaterial({
      color: 0xffd166,
      dashSize: 0.5,
      gapSize: 0.3,
      linewidth: 2,
      transparent: true,
      opacity: 0.7
    });
    this.trajectoryLine = new THREE.Line(this.trajectoryGeo, trajMat);
    this.trajectoryLine.visible = false;
    this.scene.add(this.trajectoryLine);
  }

  // Create stylized 3D Pine Trees along the range perimeter
  createRangeTrees() {
    const treeGroup = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3d2714, roughness: 0.9 });
    const leavesMat = new THREE.MeshStandardMaterial({ color: 0x1f3f22, roughness: 0.8 });

    const createPine = (x, z, scale) => {
      const tree = new THREE.Group();
      // Trunk
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * scale, 0.3 * scale, 2.5 * scale, 6), trunkMat);
      trunk.position.y = 1.25 * scale;
      trunk.castShadow = true;
      tree.add(trunk);

      // 3 Cones of Foliage
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry((1.8 - i * 0.4) * scale, 2.2 * scale, 7),
          leavesMat
        );
        cone.position.y = (2.2 + i * 1.4) * scale;
        cone.castShadow = true;
        cone.receiveShadow = true;
        tree.add(cone);
      }
      tree.position.set(x, 0, z);
      return tree;
    };

    // Left Border Trees
    for (let z = -10; z >= -90; z -= 10) {
      const x = -24 - Math.random() * 12;
      treeGroup.add(createPine(x, z, 1.2 + Math.random() * 0.6));
    }
    // Right Border Trees
    for (let z = -10; z >= -90; z -= 10) {
      const x = 24 + Math.random() * 12;
      treeGroup.add(createPine(x, z, 1.2 + Math.random() * 0.6));
    }
    // Back Hill Trees
    for (let x = -40; x <= 40; x += 8) {
      const z = -85 - Math.random() * 15;
      treeGroup.add(createPine(x, z, 1.4 + Math.random() * 0.8));
    }

    this.scene.add(treeGroup);
  }

  // Create visual wind flags on poles
  createWindFlags() {
    this.windFlags = [];
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 });
    const flagMat = new THREE.MeshBasicMaterial({ color: 0xf5a623, side: THREE.DoubleSide });

    const flagPositions = [
      new THREE.Vector3(-12, 0, -20),
      new THREE.Vector3(12, 0, -40),
      new THREE.Vector3(-8, 0, -60)
    ];

    flagPositions.forEach((pos) => {
      const flagGroup = new THREE.Group();
      flagGroup.position.copy(pos);

      // Pole
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4, 8), poleMat);
      pole.position.y = 2;
      pole.castShadow = true;
      flagGroup.add(pole);

      // Pennant cloth
      const flagGeo = new THREE.BufferGeometry();
      const vertices = new Float32Array([
        0, 3.8, 0,
        1.2, 3.5, 0,
        0, 3.2, 0
      ]);
      flagGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      const flagMesh = new THREE.Mesh(flagGeo, flagMat);
      flagGroup.add(flagMesh);

      this.scene.add(flagGroup);
      this.windFlags.push({ group: flagGroup, mesh: flagMesh, vertices: vertices, geo: flagGeo });
    });
  }

  // =========================================================================
  // First-Person Bow & Arrow 3D Model
  // =========================================================================
  buildBowAndArrow() {
    this.bowGroup = new THREE.Group();

    // Wood & Limb Materials
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x5a3318,
      roughness: 0.4,
      metalness: 0.1
    });
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.9
    });
    const stringMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee });

    // Bow Riser (Handle Grip)
    const riserGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.28, 12);
    const riser = new THREE.Mesh(riserGeo, gripMat);
    this.bowGroup.add(riser);

    // Upper Limb (Recurve curve using curve segment)
    const upperLimbGeo = new THREE.CylinderGeometry(0.016, 0.01, 0.45, 8);
    this.upperLimb = new THREE.Mesh(upperLimbGeo, woodMat);
    this.upperLimb.position.set(0, 0.32, -0.06);
    this.upperLimb.rotation.x = -0.32;
    this.bowGroup.add(this.upperLimb);

    // Lower Limb
    const lowerLimbGeo = new THREE.CylinderGeometry(0.01, 0.016, 0.45, 8);
    this.lowerLimb = new THREE.Mesh(lowerLimbGeo, woodMat);
    this.lowerLimb.position.set(0, -0.32, -0.06);
    this.lowerLimb.rotation.x = 0.32;
    this.bowGroup.add(this.lowerLimb);

    // Upper Bow String
    this.stringUpperGeo = new THREE.BufferGeometry();
    const strUpPos = new Float32Array([0, 0.52, -0.13, 0, 0, 0]);
    this.stringUpperGeo.setAttribute('position', new THREE.BufferAttribute(strUpPos, 3));
    this.stringUpper = new THREE.Line(this.stringUpperGeo, stringMat);
    this.bowGroup.add(this.stringUpper);

    // Lower Bow String
    this.stringLowerGeo = new THREE.BufferGeometry();
    const strLowPos = new Float32Array([0, -0.52, -0.13, 0, 0, 0]);
    this.stringLowerGeo.setAttribute('position', new THREE.BufferAttribute(strLowPos, 3));
    this.stringLower = new THREE.Line(this.stringLowerGeo, stringMat);
    this.bowGroup.add(this.stringLower);

    // Nocked Arrow in Bow
    this.nockedArrow = this.createArrowMesh();
    this.nockedArrow.position.set(0.02, 0, 0.15); // Resting on bow shelf
    this.bowGroup.add(this.nockedArrow);

    // Position Bow in First-Person Camera View
    this.bowGroup.position.set(0.18, -0.16, -0.45);
    this.bowGroup.rotation.y = -0.08;
    this.camera.add(this.bowGroup);
    this.scene.add(this.camera);
  }

  // Create standalone 3D Arrow Mesh (Shaft, broadhead tip, feathers)
  createArrowMesh() {
    const arrowGroup = new THREE.Group();
    arrowGroup.isArrowMesh = true;

    // Shaft
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.6 });
    const shaftGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.85, 8);
    shaftGeo.rotateX(Math.PI / 2);
    const shaft = new THREE.Mesh(shaftGeo, shaftMat);
    shaft.castShadow = true;
    arrowGroup.add(shaft);

    // Metal Arrowhead Tip
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xd0d0d0, metalness: 0.9, roughness: 0.2 });
    const tipGeo = new THREE.ConeGeometry(0.016, 0.08, 6);
    tipGeo.rotateX(-Math.PI / 2);
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.z = -0.46;
    tip.castShadow = true;
    arrowGroup.add(tip);

    // Fletchings (Feathers)
    const featherMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, side: THREE.DoubleSide });
    for (let f = 0; f < 3; f++) {
      const fGeo = new THREE.PlaneGeometry(0.03, 0.12);
      const feather = new THREE.Mesh(fGeo, featherMat);
      feather.position.z = 0.35;
      feather.rotation.z = (f * Math.PI * 2) / 3;
      feather.position.x = Math.cos((f * Math.PI * 2) / 3) * 0.015;
      feather.position.y = Math.sin((f * Math.PI * 2) / 3) * 0.015;
      arrowGroup.add(feather);
    }

    return arrowGroup;
  }

  // =========================================================================
  // User Input & Event Listeners
  // =========================================================================
  initEventHandlers() {
    // Pointer Lock for First-Person Mouse Look
    this.canvas.addEventListener('click', () => {
      if (this.gameState === this.STATE_PLAYING || this.gameState === this.STATE_COUNTDOWN) {
        if (document.pointerLockElement !== this.canvas) {
          this.canvas.requestPointerLock();
        }
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === this.canvas;
    });

    // Mouse Movement Aiming (Pointer Lock & Drag Fallback)
    let isDraggingAim = false;
    let lastMouseX = 0;
    let lastMouseY = 0;

    window.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked) {
        this.targetYaw -= e.movementX * this.mouseSensitivity;
        this.targetPitch -= e.movementY * this.mouseSensitivity;
      } else if (isDraggingAim) {
        const deltaX = e.clientX - lastMouseX;
        const deltaY = e.clientY - lastMouseY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        this.targetYaw -= deltaX * this.mouseSensitivity * 1.5;
        this.targetPitch -= deltaY * this.mouseSensitivity * 1.5;
      } else if (this.gameState === this.STATE_PLAYING || this.gameState === this.STATE_COUNTDOWN) {
        // Subtle normalized viewport tracking when not locked
        const normX = (e.clientX / window.innerWidth - 0.5) * 2;
        const normY = (e.clientY / window.innerHeight - 0.5) * 2;
        this.targetYaw = -normX * 0.6;
        this.targetPitch = -normY * 0.35;
      }

      // Clamp pitch to avoid neck breaking
      this.targetPitch = Math.max(-Math.PI * 0.28, Math.min(Math.PI * 0.28, this.targetPitch));
      // Clamp yaw within archery range arc (-60 to +60 deg)
      this.targetYaw = Math.max(-Math.PI * 0.42, Math.min(Math.PI * 0.42, this.targetYaw));
    });

    // Mouse Down / Up for Drawing Bow & Drag Aim
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        isDraggingAim = true;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        this.startDrawing();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        isDraggingAim = false;
        if (this.isDrawing) {
          this.releaseArrow();
        }
      }
    });

    // Touch Support for Mobile / Tablets
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        lastMouseX = touch.clientX;
        lastMouseY = touch.clientY;
        isDraggingAim = true;
        this.startDrawing();
      }
    }, { passive: true });

    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const deltaX = touch.clientX - lastMouseX;
        const deltaY = touch.clientY - lastMouseY;
        lastMouseX = touch.clientX;
        lastMouseY = touch.clientY;

        this.targetYaw -= deltaX * this.mouseSensitivity * 1.8;
        this.targetPitch -= deltaY * this.mouseSensitivity * 1.8;
        this.targetPitch = Math.max(-Math.PI * 0.28, Math.min(Math.PI * 0.28, this.targetPitch));
        this.targetYaw = Math.max(-Math.PI * 0.42, Math.min(Math.PI * 0.42, this.targetYaw));
      }
    }, { passive: true });

    this.canvas.addEventListener('touchend', () => {
      isDraggingAim = false;
      if (this.isDrawing) {
        this.releaseArrow();
      }
    }, { passive: true });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && this.isPointerLocked && !this.isDrawing) {
        e.preventDefault();
        this.startDrawing();
      }
      if (e.code === 'KeyR') {
        e.preventDefault();
        this.restartSpeedrun();
      }
      if (e.code === 'KeyT') {
        this.toggleTrajectoryAid();
      }
      if (e.code === 'KeyM') {
        const enabled = window.soundEngine.toggleSound();
        const soundEl = document.getElementById('sound-status');
        if (soundEl) soundEl.textContent = enabled ? 'ON' : 'MUTED';
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' && this.isDrawing) {
        e.preventDefault();
        this.releaseArrow();
      }
    });

    // Resize Handler
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // =========================================================================
  // UI Dialogs, Modals & Buttons
  // =========================================================================
  initUI() {
    // Start Modal
    const startModal = document.getElementById('start-modal');
    const btnStart = document.getElementById('btn-start-game');
    const btnBoardIntro = document.getElementById('btn-view-board-intro');
    const playerNameInput = document.getElementById('player-name-input');

    if (btnStart) {
      btnStart.addEventListener('click', () => {
        window.soundEngine.init();
        window.soundEngine.playClick();
        if (playerNameInput && playerNameInput.value.trim()) {
          this.playerName = playerNameInput.value.trim().slice(0, 16);
        }
        if (startModal) startModal.close();
        this.canvas.requestPointerLock();
        this.startCountdown();
      });
    }

    if (btnBoardIntro) {
      btnBoardIntro.addEventListener('click', () => {
        window.soundEngine.init();
        window.soundEngine.playClick();
        this.openLeaderboard();
      });
    }

    // HUD Buttons
    const btnRestart = document.getElementById('btn-restart');
    if (btnRestart) {
      btnRestart.addEventListener('click', () => {
        window.soundEngine.init();
        window.soundEngine.playClick();
        this.restartSpeedrun();
      });
    }

    const btnHUDLeaderboard = document.getElementById('btn-leaderboard');
    if (btnHUDLeaderboard) {
      btnHUDLeaderboard.addEventListener('click', () => {
        window.soundEngine.init();
        window.soundEngine.playClick();
        this.openLeaderboard();
      });
    }

    // Victory Modal Buttons
    const btnPlayAgain = document.getElementById('btn-play-again');
    const victoryModal = document.getElementById('victory-modal');
    if (btnPlayAgain) {
      btnPlayAgain.addEventListener('click', () => {
        window.soundEngine.init();
        window.soundEngine.playClick();
        if (victoryModal) victoryModal.close();
        this.restartSpeedrun();
      });
    }

    const btnViewBoardVictory = document.getElementById('btn-view-board-victory');
    if (btnViewBoardVictory) {
      btnViewBoardVictory.addEventListener('click', () => {
        window.soundEngine.init();
        window.soundEngine.playClick();
        if (victoryModal) victoryModal.close();
        this.openLeaderboard();
      });
    }

    // Leaderboard Modal
    const boardModal = document.getElementById('leaderboard-modal');
    const btnCloseBoard = document.getElementById('btn-close-leaderboard');
    const btnCloseBoardBottom = document.getElementById('btn-close-board-bottom');
    const btnResetRecords = document.getElementById('btn-reset-records');

    const closeLeaderboard = () => {
      window.soundEngine.playClick();
      if (boardModal) boardModal.close();
      if (this.gameState === this.STATE_PLAYING) {
        this.canvas.requestPointerLock();
      }
    };

    if (btnCloseBoard) btnCloseBoard.addEventListener('click', closeLeaderboard);
    if (btnCloseBoardBottom) btnCloseBoardBottom.addEventListener('click', closeLeaderboard);

    if (btnResetRecords) {
      btnResetRecords.addEventListener('click', () => {
        if (confirm("Reset all leaderboard high scores back to default champions?")) {
          window.leaderboardSystem.resetLeaderboard();
        }
      });
    }

    // Tabs in Leaderboard
    const tabs = document.querySelectorAll('.board-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        window.soundEngine.playClick();
        tabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        window.leaderboardSystem.renderTable(e.target.dataset.tab);
      });
    });
  }

  openLeaderboard(highlightId = null) {
    const modal = document.getElementById('leaderboard-modal');
    if (modal) {
      window.leaderboardSystem.renderTable('all-time', highlightId);
      modal.showModal();
    }
  }

  toggleTrajectoryAid() {
    this.trajectoryHelperEnabled = !this.trajectoryHelperEnabled;
    const statusEl = document.getElementById('aid-status');
    if (statusEl) statusEl.textContent = this.trajectoryHelperEnabled ? 'ON' : 'OFF';
    if (this.trajectoryLine) this.trajectoryLine.visible = this.trajectoryHelperEnabled && this.isDrawing;
  }

  // =========================================================================
  // Speedrun Countdown & Loop
  // =========================================================================
  startCountdown() {
    this.gameState = this.STATE_COUNTDOWN;
    this.targetsManager.resetAll();
    window.physicsEngine.randomizeWind();
    this.updateWindUI();

    const overlay = document.getElementById('countdown-overlay');
    const numEl = document.getElementById('countdown-number');
    if (overlay) overlay.classList.remove('hidden');

    let count = 3;
    if (numEl) numEl.textContent = count;
    window.soundEngine.playCountdownBeep(false);

    const timer = setInterval(() => {
      count--;
      if (count > 0) {
        if (numEl) numEl.textContent = count;
        window.soundEngine.playCountdownBeep(false);
      } else if (count === 0) {
        if (numEl) numEl.textContent = 'GO!';
        window.soundEngine.playCountdownBeep(true);
      } else {
        clearInterval(timer);
        if (overlay) overlay.classList.add('hidden');
        this.beginSpeedrun();
      }
    }, 850);
  }

  beginSpeedrun() {
    this.gameState = this.STATE_PLAYING;
    this.speedrunStartTime = performance.now();
    this.arrowsFired = 0;
    this.totalScore = 0;
    this.bullseyeCount = 0;

    const timerDisplay = document.getElementById('timer-display');
    if (timerDisplay) timerDisplay.classList.add('running');
  }

  restartSpeedrun() {
    // Clear active arrows
    this.activeArrows.forEach(arrow => {
      this.scene.remove(arrow.mesh);
    });
    this.activeArrows = [];

    const victoryModal = document.getElementById('victory-modal');
    if (victoryModal && victoryModal.open) victoryModal.close();

    const hitBanner = document.getElementById('hit-notification');
    if (hitBanner) hitBanner.classList.add('hidden');

    this.startCountdown();
  }

  updateWindUI() {
    const needle = document.getElementById('wind-needle');
    const speedVal = document.getElementById('wind-speed-val');
    const dirVal = document.getElementById('wind-dir-val');

    if (needle && speedVal && dirVal) {
      const speed = window.physicsEngine.windSpeed.toFixed(1);
      const angle = window.physicsEngine.windAngle;
      const deg = (angle * 180) / Math.PI;

      needle.style.transform = `rotate(${deg}deg)`;
      speedVal.textContent = `${speed} m/s`;

      if (deg >= 315 || deg < 45) dirVal.textContent = 'HEADWIND ↑';
      else if (deg >= 45 && deg < 135) dirVal.textContent = 'CROSSWIND ↗';
      else if (deg >= 135 && deg < 225) dirVal.textContent = 'TAILWIND ↓';
      else dirVal.textContent = 'CROSSWIND ↖';
    }
  }

  // =========================================================================
  // Bow Mechanics: Draw & Release
  // =========================================================================
  startDrawing() {
    if (this.gameState !== this.STATE_PLAYING && this.gameState !== this.STATE_MENU) return;
    this.isDrawing = true;
    this.drawStartTime = performance.now();
    this.drawPower = 0;

    const tensionWrapper = document.getElementById('tension-gauge-wrapper');
    const sightRing = document.getElementById('sight-ring');
    if (tensionWrapper) tensionWrapper.classList.add('active');
    if (sightRing) sightRing.classList.add('focus-zoom');
  }

  releaseArrow() {
    if (!this.isDrawing) return;
    this.isDrawing = false;

    const tensionWrapper = document.getElementById('tension-gauge-wrapper');
    const sightRing = document.getElementById('sight-ring');
    if (tensionWrapper) tensionWrapper.classList.remove('active');
    if (sightRing) sightRing.classList.remove('focus-zoom');

    // Only fire if draw power >= 15%
    if (this.drawPower < 0.15) {
      this.resetBowVisuals();
      return;
    }

    this.arrowsFired++;
    window.soundEngine.playBowRelease(this.drawPower);
    window.soundEngine.playArrowWhoosh();

    // Spawn arrow in flight
    this.spawnArrowInFlight(this.drawPower);
    this.resetBowVisuals();
  }

  spawnArrowInFlight(power) {
    const arrowMesh = this.createArrowMesh();

    // Get bow world position & forward aiming direction
    const arrowStartPos = new THREE.Vector3();
    this.nockedArrow.getWorldPosition(arrowStartPos);

    // Aim direction vector from camera lookAt
    const aimDir = new THREE.Vector3();
    this.camera.getWorldDirection(aimDir);

    arrowMesh.position.copy(arrowStartPos);
    this.scene.add(arrowMesh);

    const speed = this.minArrowSpeed + power * (this.maxArrowSpeed - this.minArrowSpeed);
    const velocity = aimDir.clone().multiplyScalar(speed);

    const arrowEntity = {
      mesh: arrowMesh,
      position: arrowStartPos.clone(),
      prevPosition: arrowStartPos.clone(),
      velocity: velocity,
      flightTime: 0,
      isEmbedded: false,
      wobbleTime: 0,
      maxWobbleTime: 0,
      embedRotX: 0,
      embedRotZ: 0
    };

    this.activeArrows.push(arrowEntity);
  }

  resetBowVisuals() {
    this.drawPower = 0;
    // Reset bowstring & nocked arrow
    this.upperLimb.rotation.x = -0.32;
    this.lowerLimb.rotation.x = 0.32;
    this.nockedArrow.position.set(0.02, 0, 0.15);

    const strUpPos = this.stringUpperGeo.attributes.position.array;
    strUpPos[3] = 0; strUpPos[4] = 0; strUpPos[5] = 0;
    this.stringUpperGeo.attributes.position.needsUpdate = true;

    const strLowPos = this.stringLowerGeo.attributes.position.array;
    strLowPos[3] = 0; strLowPos[4] = 0; strLowPos[5] = 0;
    this.stringLowerGeo.attributes.position.needsUpdate = true;

    if (this.trajectoryLine) this.trajectoryLine.visible = false;
  }

  // =========================================================================
  // Target Hit Handler & Speedrun Completion
  // =========================================================================
  handleTargetHit(hitResult) {
    const { target, score, isBullseye, allCleared, isNewTargetClear } = hitResult;

    window.soundEngine.playTargetHit(isBullseye, score);
    this.totalScore += score;
    if (isBullseye) this.bullseyeCount++;

    // Hit Notification Banner
    this.showHitBanner(target, score, isBullseye);

    // If all 4 targets are cleared -> STOP TIMER & TRIGGER VICTORY!
    if (allCleared && this.gameState === this.STATE_PLAYING) {
      this.finishSpeedrun();
    }
  }

  showHitBanner(target, score, isBullseye) {
    const banner = document.getElementById('hit-notification');
    const title = document.getElementById('hit-banner-title');
    const scoreBadge = document.getElementById('hit-banner-score');
    const targetName = document.getElementById('hit-banner-target');

    if (!banner || !title || !scoreBadge || !targetName) return;

    title.textContent = isBullseye ? '🎯 BULLSEYE!' : 'TARGET HIT!';
    scoreBadge.textContent = `+${score} PTS`;
    targetName.textContent = `${target.name} (${target.distLabel})`;

    banner.classList.remove('hidden');
    if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
    this.bannerTimeout = setTimeout(() => {
      banner.classList.add('hidden');
    }, 1800);
  }

  finishSpeedrun() {
    this.gameState = this.STATE_VICTORY;
    this.speedrunEndTime = performance.now();
    const finalSeconds = (this.speedrunEndTime - this.speedrunStartTime) / 1000;

    const timerDisplay = document.getElementById('timer-display');
    if (timerDisplay) {
      timerDisplay.classList.remove('running');
      timerDisplay.textContent = window.leaderboardSystem.formatTime(finalSeconds);
    }

    // Release pointer lock to allow UI interaction
    if (document.exitPointerLock) document.exitPointerLock();

    window.soundEngine.playVictoryFanfare();

    // Add to leaderboard system
    const result = window.leaderboardSystem.addRecord(
      this.playerName,
      finalSeconds,
      this.arrowsFired,
      this.bullseyeCount,
      this.totalScore
    );

    // Populate Victory Dialog
    const victoryModal = document.getElementById('victory-modal');
    const resFinalTime = document.getElementById('res-final-time');
    const resRawTime = document.getElementById('res-raw-time');
    const resArrows = document.getElementById('res-arrows-count');
    const resAccuracy = document.getElementById('res-accuracy');
    const resBullseyes = document.getElementById('res-bullseyes');
    const resScore = document.getElementById('res-total-score');
    const resRank = document.getElementById('res-leaderboard-rank');
    const rankTag = document.getElementById('victory-rank-tag');

    const formattedTime = window.leaderboardSystem.formatTime(finalSeconds);
    if (resFinalTime) resFinalTime.textContent = formattedTime;
    if (resRawTime) resRawTime.textContent = formattedTime;
    if (resArrows) resArrows.textContent = `${this.arrowsFired} Fired`;

    const acc = Math.min(100, Math.round((4 / Math.max(4, this.arrowsFired)) * 100));
    if (resAccuracy) resAccuracy.textContent = `${acc}%`;
    if (resBullseyes) resBullseyes.textContent = `${this.bullseyeCount} / 4`;
    if (resScore) resScore.textContent = `${this.totalScore} / 40 pts`;

    if (resRank) resRank.textContent = `#${result.rank} GLOBAL`;
    if (rankTag) {
      rankTag.textContent = result.isNewNumberOne ? '🔥 NEW ALL-TIME RECORD! RANK #1' : `LEADERBOARD RANK: #${result.rank}`;
    }

    // Trigger celebratory confetti in victory modal
    this.spawnConfetti();

    if (victoryModal) {
      setTimeout(() => {
        victoryModal.showModal();
      }, 400);
    }
  }

  // Confetti Particle Burst
  spawnConfetti() {
    const holder = document.getElementById('confetti-canvas-holder');
    if (!holder) return;
    holder.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 200;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    holder.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const particles = [];
    const colors = ['#ffd700', '#f5a623', '#2ec4b6', '#e71d36', '#ffffff'];

    for (let i = 0; i < 70; i++) {
      particles.push({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * 40,
        y: canvas.height * 0.5,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 4,
        size: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        life: 1.0
      });
    }

    const animConfetti = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach(p => {
        if (p.life > 0) {
          alive = true;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.35; // gravity
          p.rotation += p.vr;
          p.life -= 0.015;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      });
      if (alive) requestAnimationFrame(animConfetti);
    };
    animConfetti();
  }

  // =========================================================================
  // Main Animation & Physics Loop
  // =========================================================================
  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.1);

    // 1. Smooth Camera Rotation
    this.yaw += (this.targetYaw - this.yaw) * 0.25;
    this.pitch += (this.targetPitch - this.pitch) * 0.25;
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

    // 2. Stopwatch timer update
    if (this.gameState === this.STATE_PLAYING) {
      const now = performance.now();
      const elapsed = (now - this.speedrunStartTime) / 1000;
      const timerDisplay = document.getElementById('timer-display');
      if (timerDisplay) {
        timerDisplay.textContent = window.leaderboardSystem.formatTime(elapsed);
      }
    }

    // 3. Bow Drawing Animation & Tension Gauge
    if (this.isDrawing) {
      const drawDuration = (performance.now() - this.drawStartTime) / 1000;
      this.drawPower = Math.min(1.0, drawDuration / this.maxDrawTime);

      // Play continuous draw tension sound
      window.soundEngine.playBowPull(this.drawPower);

      // Limb deflection
      this.upperLimb.rotation.x = -0.32 + this.drawPower * 0.12;
      this.lowerLimb.rotation.x = 0.32 - this.drawPower * 0.12;

      // Bowstring pull back
      const pullZ = this.drawPower * 0.24;
      const strUpPos = this.stringUpperGeo.attributes.position.array;
      strUpPos[5] = pullZ;
      this.stringUpperGeo.attributes.position.needsUpdate = true;

      const strLowPos = this.stringLowerGeo.attributes.position.array;
      strLowPos[5] = pullZ;
      this.stringLowerGeo.attributes.position.needsUpdate = true;

      // Nocked arrow moves back with string
      this.nockedArrow.position.z = 0.15 + pullZ;

      // Update UI tension gauge
      const tensionPercent = Math.round(this.drawPower * 100);
      const textEl = document.getElementById('tension-text');
      const circleEl = document.getElementById('tension-fill-circle');
      if (textEl) textEl.textContent = `${tensionPercent}%`;
      if (circleEl) {
        // Circumference = 2 * PI * 52 ≈ 326.7
        const offset = 326.7 - (this.drawPower * 326.7);
        circleEl.style.strokeDashoffset = offset;
      }

      // Trajectory Aid Calculation (if enabled)
      if (this.trajectoryHelperEnabled && this.trajectoryLine) {
        this.updateTrajectoryLine();
      }
    }

    // 4. Update Targets (Movement, etc.)
    if (this.targetsManager) {
      this.targetsManager.update(dt);
    }

    // 5. Update Active Flying Arrows & Collisions
    for (let i = this.activeArrows.length - 1; i >= 0; i--) {
      const arrow = this.activeArrows[i];
      window.physicsEngine.updateArrow(arrow, dt);

      if (!arrow.isEmbedded) {
        // Target Collision Check
        const hitResult = this.targetsManager.checkArrowHit(arrow);
        if (hitResult) {
          this.handleTargetHit(hitResult);
        } else if (arrow.position.y <= 0.05) {
          // Ground Miss Collision
          arrow.isEmbedded = true;
          arrow.position.y = 0.05;
          arrow.mesh.position.y = 0.05;
          window.soundEngine.playMiss();
        } else if (arrow.flightTime > 6.0 || arrow.position.length() > 200) {
          // Out of bounds
          this.scene.remove(arrow.mesh);
          this.activeArrows.splice(i, 1);
        }
      }
    }

    // 6. Rangefinder HUD Raycast
    this.updateRangefinder();

    // 7. Wind Pennant Flutter
    this.updateWindPennants();

    // 8. Render 3D Scene
    this.renderer.render(this.scene, this.camera);
  }

  // Update Trajectory Visualizer Line
  updateTrajectoryLine() {
    const arrowStartPos = new THREE.Vector3();
    this.nockedArrow.getWorldPosition(arrowStartPos);

    const aimDir = new THREE.Vector3();
    this.camera.getWorldDirection(aimDir);

    const speed = this.minArrowSpeed + this.drawPower * (this.maxArrowSpeed - this.minArrowSpeed);
    const velocity = aimDir.clone().multiplyScalar(speed);

    const points = window.physicsEngine.calculateTrajectory(arrowStartPos, velocity, 30, 0.04);
    const posAttr = this.trajectoryGeo.attributes.position;
    for (let i = 0; i < points.length; i++) {
      posAttr.setXYZ(i, points[i].x, points[i].y, points[i].z);
    }
    this.trajectoryGeo.setDrawRange(0, points.length);
    posAttr.needsUpdate = true;
    this.trajectoryLine.visible = true;
  }

  // Rangefinder Readout: Identifies which target the archer is aiming at
  updateRangefinder() {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

    const targetDiscs = this.targetsManager.targets.map(t => t.discMesh);
    const intersects = raycaster.intersectObjects(targetDiscs, false);

    const rangeText = document.getElementById('rangefinder-text');
    if (rangeText) {
      if (intersects.length > 0) {
        const hitMesh = intersects[0].object;
        const target = this.targetsManager.targets.find(t => t.discMesh === hitMesh);
        if (target) {
          const dist = intersects[0].distance.toFixed(1);
          rangeText.textContent = `LOCKED: ${target.name} [${dist}m]`;
          rangeText.style.color = '#ffd166';
          return;
        }
      }
      rangeText.textContent = 'AIM AT TARGET';
      rangeText.style.color = 'var(--text-muted)';
    }
  }

  // Flutter wind flags
  updateWindPennants() {
    const time = performance.now() * 0.005;
    this.windFlags.forEach((wf) => {
      const pos = wf.geo.attributes.position;
      const angle = window.physicsEngine.windAngle;
      wf.group.rotation.y = angle + Math.sin(time + wf.group.position.x) * 0.12;
      pos.needsUpdate = true;
    });
  }
}

// Boot game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
  window.game = new ApexArcherGame();
});
