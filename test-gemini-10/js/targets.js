/**
 * Apex Archer - 4 Targets Management & Procedural 3D Mesh Generator
 */
class TargetsManager {
  constructor(scene) {
    this.scene = scene;
    this.targets = [];
    this.clearedCount = 0;
    this.initTargetConfigs();
  }

  initTargetConfigs() {
    this.configs = [
      {
        id: 0,
        name: "Target 1 (Close)",
        distLabel: "25m",
        distance: 25,
        position: new THREE.Vector3(0, 1.6, -25),
        radius: 0.65,
        isMoving: false
      },
      {
        id: 1,
        name: "Target 2 (Mid-Left)",
        distLabel: "45m",
        distance: 45,
        position: new THREE.Vector3(-14, 1.8, -45),
        radius: 0.65,
        isMoving: false
      },
      {
        id: 2,
        name: "Target 3 (Long-Right)",
        distLabel: "70m",
        distance: 70,
        position: new THREE.Vector3(16, 3.2, -70),
        radius: 0.72,
        isMoving: false
      },
      {
        id: 3,
        name: "Target 4 (Speed Mover)",
        distLabel: "60m",
        distance: 60,
        position: new THREE.Vector3(0, 2.2, -60),
        baseX: 0,
        radius: 0.65,
        isMoving: true,
        moveAmplitude: 14.0,
        moveSpeed: 1.3
      }
    ];
  }

  // Build 3D Models for all 4 targets
  createTargets() {
    this.targets = [];
    this.clearedCount = 0;

    this.configs.forEach((cfg) => {
      const group = new THREE.Group();
      group.position.copy(cfg.position);

      // Create realistic concentric target face canvas texture
      const targetTexture = this.generateTargetTexture();
      const faceGeo = new THREE.CylinderGeometry(cfg.radius, cfg.radius, 0.12, 36);
      faceGeo.rotateX(Math.PI / 2);

      const faceMat = new THREE.MeshStandardMaterial({
        map: targetTexture,
        roughness: 0.6,
        metalness: 0.1
      });
      const backMat = new THREE.MeshStandardMaterial({
        color: 0x8b5a2b, // Straw / wood back
        roughness: 0.9
      });

      const materials = [backMat, faceMat, backMat];
      const targetDisc = new THREE.Mesh(faceGeo, materials);
      targetDisc.castShadow = true;
      targetDisc.receiveShadow = true;
      group.add(targetDisc);

      // Wooden tripod legs & frame
      const standGroup = this.createWoodenStand(cfg.radius);
      group.add(standGroup);

      // Distance banner sign on ground
      const signGroup = this.createDistanceSign(cfg.distLabel);
      signGroup.position.set(0, -cfg.position.y + 0.5, 0.8);
      group.add(signGroup);

      // Add to scene
      this.scene.add(group);

      // Target Object reference
      const targetObj = {
        id: cfg.id,
        name: cfg.name,
        distLabel: cfg.distLabel,
        distance: cfg.distance,
        config: cfg,
        group: group,
        discMesh: targetDisc,
        radius: cfg.radius,
        isMoving: cfg.isMoving,
        moveTime: Math.random() * Math.PI,
        isCleared: false,
        score: 0,
        isBullseye: false,
        arrowsEmbedded: []
      };

      this.targets.push(targetObj);
    });

    this.updateHUDTracker();
  }

  // Procedurally generate crisp Olympic Archery target texture
  generateTargetTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    const cx = 512;
    const cy = 512;
    const maxR = 500;

    // Rings from outer to inner
    const rings = [
      { r: 1.0, color: '#ffffff', stroke: '#cccccc' }, // 1 White
      { r: 0.9, color: '#f7f7f7', stroke: '#cccccc' }, // 2 White
      { r: 0.8, color: '#1a1a1a', stroke: '#444444' }, // 3 Black
      { r: 0.7, color: '#2b2b2b', stroke: '#444444' }, // 4 Black
      { r: 0.6, color: '#00a4e4', stroke: '#007bb5' }, // 5 Blue
      { r: 0.5, color: '#0090d0', stroke: '#007bb5' }, // 6 Blue
      { r: 0.4, color: '#e52421', stroke: '#b21a17' }, // 7 Red
      { r: 0.3, color: '#d01c19', stroke: '#b21a17' }, // 8 Red
      { r: 0.2, color: '#ffcc00', stroke: '#d4a000' }, // 9 Gold
      { r: 0.1, color: '#ffb700', stroke: '#d4a000' }, // 10 Gold (Bullseye)
      { r: 0.05, color: '#ffa500', stroke: '#c07e00' } // X-Ring Center
    ];

    rings.forEach((ring) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * ring.r, 0, Math.PI * 2);
      ctx.fillStyle = ring.color;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = ring.stroke;
      ctx.stroke();
    });

    // Center X Crosshair mark
    ctx.beginPath();
    ctx.strokeStyle = '#664400';
    ctx.lineWidth = 4;
    ctx.moveTo(cx - 15, cy);
    ctx.lineTo(cx + 15, cy);
    ctx.moveTo(cx, cy - 15);
    ctx.lineTo(cx, cy + 15);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  }

  // Build wooden tripod stand
  createWoodenStand(targetRadius) {
    const standGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.9,
      metalness: 0.05
    });

    const legGeo = new THREE.CylinderGeometry(0.04, 0.05, 2.6, 8);

    // Left Front Leg
    const leftLeg = new THREE.Mesh(legGeo, woodMat);
    leftLeg.position.set(-targetRadius * 0.7, -0.6, 0);
    leftLeg.rotation.z = -0.25;
    standGroup.add(leftLeg);

    // Right Front Leg
    const rightLeg = new THREE.Mesh(legGeo, woodMat);
    rightLeg.position.set(targetRadius * 0.7, -0.6, 0);
    rightLeg.rotation.z = 0.25;
    standGroup.add(rightLeg);

    // Back Support Leg
    const backLeg = new THREE.Mesh(legGeo, woodMat);
    backLeg.position.set(0, -0.6, -0.7);
    backLeg.rotation.x = -0.38;
    standGroup.add(backLeg);

    // Cross brace
    const braceGeo = new THREE.BoxGeometry(targetRadius * 1.6, 0.06, 0.06);
    const brace = new THREE.Mesh(braceGeo, woodMat);
    brace.position.set(0, -0.8, -0.05);
    standGroup.add(brace);

    return standGroup;
  }

  // Distance marker sign
  createDistanceSign(text) {
    const signGroup = new THREE.Group();

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#222831';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const planeGeo = new THREE.PlaneGeometry(0.8, 0.4);
    const planeMat = new THREE.MeshBasicMaterial({ map: texture });
    const sign = new THREE.Mesh(planeGeo, planeMat);

    // Sign Post
    const postGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x4a3525 });
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.y = -0.3;

    signGroup.add(sign);
    signGroup.add(post);
    return signGroup;
  }

  // Update animated targets (e.g. Target 4 horizontal sweep)
  update(dt) {
    this.targets.forEach((target) => {
      if (target.isMoving) {
        target.moveTime += dt * target.config.moveSpeed;
        const newX = target.config.baseX + Math.sin(target.moveTime) * target.config.moveAmplitude;
        target.group.position.x = newX;
      }
    });
  }

  // Check collision of an arrow line segment with all 4 targets
  checkArrowHit(arrow) {
    if (arrow.isEmbedded) return null;

    for (let i = 0; i < this.targets.length; i++) {
      const target = this.targets[i];
      const targetCenter = target.group.position.clone().add(target.discMesh.position);
      const targetRadius = target.radius;

      // Plane of the target disc: Normal facing +Z (towards player at Z=0)
      const targetPlaneNormal = new THREE.Vector3(0, 0, 1);
      const planeConstant = -targetPlaneNormal.dot(targetCenter);
      const plane = new THREE.Plane(targetPlaneNormal, planeConstant);

      // Line segment from previous position to current position
      const lineSegment = new THREE.Line3(arrow.prevPosition, arrow.position);
      const intersectionPoint = new THREE.Vector3();

      if (plane.intersectLine(lineSegment, intersectionPoint)) {
        // Check if intersection point is within target circular radius
        const distFromCenter = intersectionPoint.distanceTo(targetCenter);
        if (distFromCenter <= targetRadius) {
          // Calculate score based on radial accuracy
          const ratio = distFromCenter / targetRadius;
          let score = 1;
          let isBullseye = false;

          if (ratio <= 0.1) {
            score = 10;
            isBullseye = true;
          } else if (ratio <= 0.2) {
            score = 10;
          } else if (ratio <= 0.3) {
            score = 9;
          } else if (ratio <= 0.4) {
            score = 8;
          } else if (ratio <= 0.5) {
            score = 7;
          } else if (ratio <= 0.6) {
            score = 6;
          } else if (ratio <= 0.7) {
            score = 5;
          } else if (ratio <= 0.8) {
            score = 4;
          } else if (ratio <= 0.9) {
            score = 3;
          } else {
            score = 2;
          }

          const wasAlreadyCleared = target.isCleared;
          if (!target.isCleared) {
            target.isCleared = true;
            target.score = score;
            target.isBullseye = isBullseye;
            this.clearedCount++;
          }

          // Attach arrow to target group so it moves seamlessly with moving targets!
          target.group.worldToLocal(intersectionPoint);
          arrow.mesh.position.copy(intersectionPoint);
          target.group.add(arrow.mesh);

          arrow.isEmbedded = true;
          arrow.wobbleTime = 0.35;
          arrow.maxWobbleTime = 0.35;
          arrow.embedRotX = arrow.mesh.rotation.x;
          arrow.embedRotZ = arrow.mesh.rotation.z;

          this.updateHUDTracker();

          return {
            target: target,
            score: score,
            isBullseye: isBullseye,
            allCleared: this.clearedCount >= 4,
            isNewTargetClear: !wasAlreadyCleared,
            clearedCount: this.clearedCount
          };
        }
      }
    }
    return null;
  }

  // Update top HUD badges for targets
  updateHUDTracker() {
    this.targets.forEach((t, idx) => {
      const indEl = document.getElementById(`target-ind-${idx}`);
      const statusEl = document.getElementById(`target-status-${idx}`);
      if (!indEl || !statusEl) return;

      if (t.isCleared) {
        indEl.classList.add('cleared');
        statusEl.textContent = t.isBullseye ? 'BULLSEYE 10' : `HIT +${t.score}`;
      } else {
        indEl.classList.remove('cleared');
        statusEl.textContent = 'READY';
      }
    });
  }

  // Reset targets state for a new speedrun run
  resetAll() {
    this.clearedCount = 0;
    this.targets.forEach((t) => {
      t.isCleared = false;
      t.score = 0;
      t.isBullseye = false;
      // Remove embedded arrows
      for (let i = t.group.children.length - 1; i >= 0; i--) {
        const child = t.group.children[i];
        if (child.isArrowMesh) {
          t.group.remove(child);
        }
      }
    });
    this.updateHUDTracker();
  }
}

window.TargetsManager = TargetsManager;
