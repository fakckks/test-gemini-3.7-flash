/**
 * Apex Archer - Ballistics & Collision Physics Engine
 */
class PhysicsEngine {
  constructor() {
    this.gravity = new THREE.Vector3(0, -9.81, 0); // m/s^2
    this.airResistance = 0.003; // Drag factor
    this.wind = new THREE.Vector3(0, 0, 0);
    this.windSpeed = 2.4; // m/s
    this.windAngle = Math.PI * 0.25; // Direction
    this.updateWindVector();
  }

  // Update wind direction & speed
  setWind(speed, angle) {
    this.windSpeed = speed;
    this.windAngle = angle;
    this.updateWindVector();
  }

  // Randomize wind slightly for speedrun dynamics
  randomizeWind() {
    this.windSpeed = (1.0 + Math.random() * 4.0); // 1.0 to 5.0 m/s
    this.windAngle = Math.random() * Math.PI * 2;
    this.updateWindVector();
  }

  updateWindVector() {
    this.wind.set(
      Math.sin(this.windAngle) * this.windSpeed * 0.15,
      0,
      Math.cos(this.windAngle) * this.windSpeed * 0.05
    );
  }

  // Step arrow ballistics
  updateArrow(arrow, dt) {
    if (arrow.isEmbedded) {
      // Handle embedding quiver vibration
      if (arrow.wobbleTime > 0) {
        arrow.wobbleTime -= dt;
        const decay = arrow.wobbleTime / arrow.maxWobbleTime;
        const freq = 45;
        const offset = Math.sin((arrow.maxWobbleTime - arrow.wobbleTime) * freq) * decay * 0.04;
        arrow.mesh.rotation.z = arrow.embedRotZ + offset;
        arrow.mesh.rotation.x = arrow.embedRotX + offset * 0.5;
      }
      return;
    }

    // Previous position for continuous collision line segment
    arrow.prevPosition.copy(arrow.position);

    // Forces: Gravity + Drag + Wind
    const dragForce = arrow.velocity.clone().multiplyScalar(-this.airResistance * arrow.velocity.length());
    const windForce = this.wind.clone();

    // Total acceleration
    const accel = this.gravity.clone().add(dragForce).add(windForce);

    // Update velocity & position
    arrow.velocity.addScaledVector(accel, dt);
    arrow.position.addScaledVector(arrow.velocity, dt);

    // Align arrow orientation with velocity vector
    if (arrow.velocity.lengthSq() > 0.01) {
      const dir = arrow.velocity.clone().normalize();
      // Three.js arrow pointing along +Z or -Z
      const targetQuat = new THREE.Quaternion();
      const lookMat = new THREE.Matrix4();
      lookMat.lookAt(new THREE.Vector3(0, 0, 0), dir, new THREE.Vector3(0, 1, 0));
      targetQuat.setFromRotationMatrix(lookMat);
      arrow.mesh.quaternion.slerp(targetQuat, 0.4);
    }

    arrow.mesh.position.copy(arrow.position);
    arrow.flightTime += dt;
  }

  // Calculate trajectory points for Trajectory Aid (T key)
  calculateTrajectory(startPos, initialVelocity, maxSteps = 40, timeStep = 0.04) {
    const points = [];
    const pos = startPos.clone();
    const vel = initialVelocity.clone();

    for (let i = 0; i < maxSteps; i++) {
      points.push(pos.clone());

      const dragForce = vel.clone().multiplyScalar(-this.airResistance * vel.length());
      const windForce = this.wind.clone();
      const accel = this.gravity.clone().add(dragForce).add(windForce);

      vel.addScaledVector(accel, timeStep);
      pos.addScaledVector(vel, timeStep);

      if (pos.y <= 0.05) {
        points.push(pos.clone());
        break;
      }
    }
    return points;
  }
}

window.physicsEngine = new PhysicsEngine();
