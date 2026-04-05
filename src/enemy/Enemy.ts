import * as THREE from "three";
import { HealthComponent } from "../systems/Health";
import {
  ENEMY_ATTACK_RATE,
  ENEMY_DAMAGE,
  ENEMY_MAX_HEALTH,
  ENEMY_SPEED,
  ENEMY_STOP_DISTANCE
} from "../utils/Constants";
import { createBox } from "../utils/Helpers";
import { EnemyUI } from "./EnemyUI";

export class Enemy {
  public readonly mesh: THREE.Mesh;
  public readonly health = new HealthComponent(ENEMY_MAX_HEALTH);
  public readonly radius = 0.75;

  private attackCooldown = 0;
  private flashTime = 0;

  private ui: EnemyUI;

  constructor(position: THREE.Vector3) {
    // Body
    this.mesh = createBox(1.2, 2.4, 1.2, 0xd65236);
    this.mesh.position.copy(position);
    this.mesh.position.y = 1.2;
    this.mesh.name = "enemy";

    // UI
    this.ui = new EnemyUI();
    this.mesh.add(this.ui.object);
    this.ui.object.position.set(0, 2.6, 0);
  }

  public get position(): THREE.Vector3 {
    return this.mesh.position;
  }

  public update(
    delta: number,
    playerPosition: THREE.Vector3,
    onContactDamage: (amount: number) => void,
    camera?: THREE.Camera
  ): void {
    if (this.health.isDead) {
      this.mesh.visible = false;
      return;
    }

    // Movement
    const toPlayer = new THREE.Vector3().subVectors(playerPosition, this.position);
    const distance = toPlayer.length();

    if (distance > ENEMY_STOP_DISTANCE) {
      toPlayer.normalize();
      this.position.addScaledVector(toPlayer, ENEMY_SPEED * delta);

      // Face player
      this.mesh.lookAt(playerPosition.x, this.position.y, playerPosition.z);
    }

    // Attack
    this.attackCooldown -= delta;
    if (distance <= ENEMY_STOP_DISTANCE && this.attackCooldown <= 0) {
      onContactDamage(ENEMY_DAMAGE);
      this.attackCooldown = ENEMY_ATTACK_RATE;
    }

    // Update UI
    this.ui.update(this.health.current, ENEMY_MAX_HEALTH);

    // Make health bar face camera (billboard)
    if (camera) {
      this.ui.object.lookAt(camera.position);
    }

    // Damage flash effect
    const material = this.mesh.material as THREE.MeshStandardMaterial;

    if (this.flashTime > 0) {
      this.flashTime -= delta;
      material.color.set(0xffffff);
    } else {
      material.color.set(0xd65236);
    }
  }

  public damage(amount: number): boolean {
    this.health.damage(amount);

    // Trigger hit flash
    this.flashTime = 0.1;

    return this.health.isDead;
  }
}
