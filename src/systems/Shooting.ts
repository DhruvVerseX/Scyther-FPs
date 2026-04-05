import * as THREE from "three";
import { EnemyManager } from "../enemy/EnemyManager";
import {
  MUZZLE_FLASH_DURATION,
  SHOOT_COOLDOWN,
  WEAPON_RANGE,
  WEAPON_DAMAGE
} from "../utils/Constants";

export class ShootingSystem {
  private readonly raycaster = new THREE.Raycaster();
  private cooldown = 0;
  private muzzleTime = 0;

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly enemyManager: EnemyManager,
    private readonly flashLight: THREE.PointLight,
    private readonly onShot: () => void
  ) {}

  public update(delta: number): void {
    this.cooldown = Math.max(0, this.cooldown - delta);
    this.muzzleTime = Math.max(0, this.muzzleTime - delta);
    this.flashLight.intensity = this.muzzleTime > 0 ? 2.8 : 0;
  }

  public shoot(): void {
    if (this.cooldown > 0) {
      return;
    }

    this.cooldown = SHOOT_COOLDOWN;
    this.muzzleTime = MUZZLE_FLASH_DURATION;
    this.onShot();

    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    this.raycaster.far = WEAPON_RANGE;
    const intersections = this.raycaster.intersectObjects(
      this.enemyManager.getShootTargets(),
      false
    );

    if (intersections[0]) {
      this.enemyManager.handleShot(intersections[0].object, WEAPON_DAMAGE);
    }
  }
}
