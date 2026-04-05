import * as THREE from "three";
import { CollisionSystem } from "../systems/Collision";
import { HealthComponent } from "../systems/Health";
import { Controls } from "./Controls";
import {
  FLOOR_Y,
  GRAVITY,
  JUMP_FORCE,
  MOVE_SPEED,
  PLAYER_HEIGHT,
  PLAYER_MAX_HEALTH
} from "../utils/Constants";

// Enhanced physics constants
const ACCELERATION = 45; 
const DECELERATION = 28; 
const AIR_ACCELERATION = 18; 
const AIR_DECELERATION = 4; 
const WALK_SPEED = 10;
const SPRINT_SPEED = 16;
const COYOTE_TIME = 0.15; 
const JUMP_BUFFER_TIME = 0.12; 
const TERMINAL_VELOCITY = -52; 
const BOUNCE_DAMPENING = 0.25; 
const FOV_BASE = 75;
const FOV_MAX = 88;
const FOV_SCOPE = 22;
const LEAN_AMOUNT = 0.04;
const SWAY_AMOUNT = 0.02;

export class Player {
  public readonly health = new HealthComponent(PLAYER_MAX_HEALTH);
  public readonly velocity = new THREE.Vector3();
  public canMove = true;
  
  private onGround = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private lastGroundY = FLOOR_Y + PLAYER_HEIGHT;
  
  // Camera effects
  private bobPhase = 0;
  private bobIntensity = 0;
  private landingSquash = 0;
  private readonly baseHeight: number;

  constructor(
    public readonly camera: THREE.PerspectiveCamera,
    private readonly controls: Controls,
    private readonly collisionSystem: CollisionSystem
  ) {
    this.baseHeight = PLAYER_HEIGHT;
    this.reset();
  }

  public get position(): THREE.Vector3 {
    return this.camera.position;
  }

  public reset(): void {
    this.camera.position.set(0, PLAYER_HEIGHT, 12);
    this.controls.resetLook();
    this.velocity.set(0, 0, 0);
    this.health.reset();
    this.onGround = true;
    this.canMove = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.bobPhase = 0;
    this.bobIntensity = 0;
    this.landingSquash = 0;
  }

  public update(delta: number): void {
    delta = Math.min(delta, 0.1);

    if (!this.canMove) {
      return;
    }

    this.updateMovement(delta);
    this.updateJump(delta);
    this.applyGravity(delta);
    this.resolveCollisions(delta);
    this.updateCameraEffects(delta);
  }

  private updateMovement(delta: number): void {
    const inputDir = this.getInputDirection();
    const isSprinting = this.controls.keys.sprint && this.controls.keys.forward;
    const isScoping = this.controls.keys.scoping;
    
    // Slow down walk speed slightly while scoping
    const targetSpeed = isScoping ? (WALK_SPEED * 0.6) : (isSprinting ? SPRINT_SPEED : WALK_SPEED);
    
    const accel = this.onGround ? ACCELERATION : AIR_ACCELERATION;
    const decel = this.onGround ? DECELERATION : AIR_DECELERATION;

    const currentHorizVel = new THREE.Vector2(this.velocity.x, this.velocity.z);
    const currentSpeed = currentHorizVel.length();

    if (inputDir.lengthSq() > 0) {
      const input2D = new THREE.Vector2(inputDir.x, inputDir.z);
      currentHorizVel.x += input2D.x * accel * delta;
      currentHorizVel.y += input2D.y * accel * delta;

      const speedAfterAccel = currentHorizVel.length();
      if (speedAfterAccel > targetSpeed) {
        const lerpFactor = this.onGround ? 0.2 : 0.05;
        const clampedSpeed = THREE.MathUtils.lerp(speedAfterAccel, targetSpeed, lerpFactor);
        currentHorizVel.multiplyScalar(clampedSpeed / speedAfterAccel);
      }
    } else {
      if (currentSpeed > 0) {
        const frictionReduction = decel * delta;
        const newSpeed = Math.max(0, currentSpeed - frictionReduction);
        currentHorizVel.multiplyScalar(newSpeed / currentSpeed);
      }
    }

    this.velocity.x = currentHorizVel.x;
    this.velocity.z = currentHorizVel.y;
  }

  private getInputDirection(): THREE.Vector3 {
    const direction = new THREE.Vector3();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);

    forward.y = 0;
    right.y = 0;
    forward.normalize();
    right.normalize();

    if (this.controls.keys.forward) direction.add(forward);
    if (this.controls.keys.backward) direction.sub(forward);
    if (this.controls.keys.right) direction.add(right);
    if (this.controls.keys.left) direction.sub(right);

    if (direction.lengthSq() > 0) {
      direction.normalize();
    }

    return direction;
  }

  private updateJump(delta: number): void {
    if (!this.onGround) {
      this.coyoteTimer += delta;
    } else {
      this.coyoteTimer = 0;
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= delta;
    }

    if (this.controls.consumeJump()) {
      this.jumpBufferTimer = JUMP_BUFFER_TIME;
    }

    const canJump = (this.onGround || this.coyoteTimer < COYOTE_TIME);
    if (canJump && this.jumpBufferTimer > 0) {
      this.velocity.y = JUMP_FORCE;
      this.onGround = false;
      this.coyoteTimer = COYOTE_TIME; 
      this.jumpBufferTimer = 0;
    }
  }

  private applyGravity(delta: number): void {
    const gravityScale = this.controls.keys.scoping ? 0.8 : 1.0; 
    this.velocity.y -= GRAVITY * delta * gravityScale;

    if (this.velocity.y < TERMINAL_VELOCITY) {
      this.velocity.y = TERMINAL_VELOCITY;
    }

    if (this.velocity.y > 0 && !this.controls.keys.jump) {
      this.velocity.y *= 0.85; 
    }
  }

  private resolveCollisions(delta: number): void {
    const wasOnGround = this.onGround;
    const previousY = this.position.y;
    const desired = this.position.clone().add(this.velocity.clone().multiplyScalar(delta));
    const resolved = this.collisionSystem.resolvePlayerMovement(this.position, desired);
    
    const collisionDelta = resolved.clone().sub(desired);
    if (collisionDelta.lengthSq() > 0.0001) {
      if (Math.abs(collisionDelta.x) > 0.001) this.velocity.x *= BOUNCE_DAMPENING;
      if (Math.abs(collisionDelta.z) > 0.001) this.velocity.z *= BOUNCE_DAMPENING;
    }

    this.position.copy(resolved);

    const onGroundThreshold = FLOOR_Y + this.baseHeight + 0.01;
    if (this.position.y <= onGroundThreshold) {
      this.position.y = FLOOR_Y + this.baseHeight;
      if (!wasOnGround && this.velocity.y < -5) {
        this.landingSquash = Math.min(0.15, Math.abs(this.velocity.y) * 0.02);
      }
      this.velocity.y = 0;
      this.onGround = true;
      this.lastGroundY = this.position.y;
    } else {
      if (this.position.y < previousY && this.velocity.y > 0) {
        this.velocity.y *= -BOUNCE_DAMPENING;
      }
      this.onGround = false;
    }
  }

  private updateCameraEffects(delta: number): void {
    const horizontalSpeed = this.getSpeed();
    const isSprinting = this.controls.keys.sprint && this.controls.keys.forward;
    const isScoping = this.controls.keys.scoping;
    const isMoving = horizontalSpeed > 0.5;

    // SENSITIVITY ADJUSTMENT (Reduce speed by 70% while scoping)
    this.controls.mouseSensitivity = isScoping ? 0.0006 : 0.0022;

    // FOV ZOOM
    let targetFOV = FOV_BASE;
    if (isScoping) {
      targetFOV = FOV_SCOPE;
    } else {
      const speedRatio = horizontalSpeed / SPRINT_SPEED;
      targetFOV = THREE.MathUtils.lerp(FOV_BASE, FOV_MAX, Math.pow(speedRatio, 2));
    }
    
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, delta * (isScoping ? 12 : 4));
    this.camera.updateProjectionMatrix();

    // BOBBING (Reduced while aiming)
    if (this.onGround && isMoving) {
      const bobFreq = isSprinting ? 12 : 8;
      this.bobPhase += delta * bobFreq;
      const intensityTarget = isScoping ? 0.1 : (isSprinting ? 1.4 : 1.0);
      this.bobIntensity = THREE.MathUtils.lerp(this.bobIntensity, intensityTarget, delta * 3);
    } else {
      this.bobIntensity = THREE.MathUtils.lerp(this.bobIntensity, 0, delta * 6);
    }

    const bobY = Math.sin(this.bobPhase) * 0.08 * this.bobIntensity;
    
    if (this.landingSquash > 0) {
      this.landingSquash = THREE.MathUtils.lerp(this.landingSquash, 0, delta * 8);
    }

    let targetLean = 0;
    if (!isScoping) {
      if (this.controls.keys.left) targetLean += LEAN_AMOUNT;
      if (this.controls.keys.right) targetLean -= LEAN_AMOUNT;
    }

    const baseY = this.onGround ? this.baseHeight : this.position.y;
    this.camera.position.y = baseY + bobY - (this.landingSquash * 0.8);

    // WEAPON ADS POSITIONING
    const weapon = this.camera.children.find(c => c instanceof THREE.Group);
    if (weapon) {
      const targetWeaponX = isScoping ? 0 : (0.32 - (this.velocity.x * SWAY_AMOUNT));
      const targetWeaponY = isScoping ? -0.16 : (-0.35 + (bobY * 0.4) - (this.velocity.y * 0.005));
      const targetWeaponZ = isScoping ? -0.45 : -0.65;
      
      weapon.position.x = THREE.MathUtils.lerp(weapon.position.x, targetWeaponX, delta * 15);
      weapon.position.y = THREE.MathUtils.lerp(weapon.position.y, targetWeaponY, delta * 15);
      weapon.position.z = THREE.MathUtils.lerp(weapon.position.z, targetWeaponZ, delta * 15);
      
      weapon.rotation.y = THREE.MathUtils.lerp(weapon.rotation.y, targetLean * 2, delta * 4);
    }
  }

  public damage(amount: number): void {
    this.health.damage(amount);
  }

  public getSpeed(): number {
    return Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
  }

  public isMoving(): boolean {
    return this.getSpeed() > 0.1;
  }
}
