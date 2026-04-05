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

export class Player {
  public readonly health = new HealthComponent(PLAYER_MAX_HEALTH);
  public readonly velocity = new THREE.Vector3();
  public canMove = true;
  private onGround = true;

  constructor(
    public readonly camera: THREE.PerspectiveCamera,
    private readonly controls: Controls,
    private readonly collisionSystem: CollisionSystem
  ) {
    this.reset();
  }

  public get position(): THREE.Vector3 {
    return this.camera.position;
  }

  public reset(): void {
    this.camera.position.set(0, PLAYER_HEIGHT, 12);
    this.camera.rotation.set(0, 0, 0);
    this.velocity.set(0, 0, 0);
    this.health.reset();
    this.onGround = true;
    this.canMove = true;
  }

  public update(delta: number): void {
    if (!this.canMove) {
      return;
    }

    const direction = new THREE.Vector3();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);

    forward.y = 0;
    right.y = 0;
    forward.normalize();
    right.normalize();

    if (this.controls.keys.forward) {
      direction.add(forward);
    }
    if (this.controls.keys.backward) {
      direction.sub(forward);
    }
    if (this.controls.keys.right) {
      direction.add(right);
    }
    if (this.controls.keys.left) {
      direction.sub(right);
    }

    if (direction.lengthSq() > 0) {
      direction.normalize().multiplyScalar(MOVE_SPEED * delta);
    }

    if (this.onGround && this.controls.consumeJump()) {
      this.velocity.y = JUMP_FORCE;
      this.onGround = false;
    }

    this.velocity.y -= GRAVITY * delta;

    const desired = this.position.clone().add(direction);
    desired.y += this.velocity.y * delta;

    const resolved = this.collisionSystem.resolvePlayerMovement(this.position, desired);
    this.position.copy(resolved);

    if (this.position.y <= FLOOR_Y + PLAYER_HEIGHT) {
      this.position.y = FLOOR_Y + PLAYER_HEIGHT;
      this.velocity.y = 0;
      this.onGround = true;
    }
  }

  public damage(amount: number): void {
    this.health.damage(amount);
  }
}
