import * as THREE from "three";
import { Enemy } from "./Enemy";
import { randomRange } from "../utils/Helpers";
import { ENEMY_SPAWN_RATE, INITIAL_ENEMIES, WORLD_SIZE } from "../utils/Constants";

export class EnemyManager {
  public readonly enemies: Enemy[] = [];
  private spawnTimer = ENEMY_SPAWN_RATE;

  constructor(
    private readonly scene: THREE.Scene,
    private readonly blockedAreas: THREE.Box3[],
    private readonly onKill: () => void
  ) {}

  public reset(): void {
    this.clear();
    for (let index = 0; index < INITIAL_ENEMIES; index += 1) {
      this.spawnEnemy();
    }
    this.spawnTimer = ENEMY_SPAWN_RATE;
  }

  public clear(): void {
    for (const enemy of this.enemies) {
      this.scene.remove(enemy.mesh);
    }
    this.enemies.length = 0;
  }

  public update(
    delta: number,
    playerPosition: THREE.Vector3,
    onPlayerDamage: (amount: number) => void
  ): void {
    this.spawnTimer -= delta;

    if (this.spawnTimer <= 0) {
      this.spawnEnemy();
      this.spawnTimer = ENEMY_SPAWN_RATE;
    }

    for (const enemy of this.enemies) {
      enemy.update(delta, playerPosition, onPlayerDamage);
    }
  }

  public handleShot(target: THREE.Object3D, damage: number): boolean {
    const enemy = this.enemies.find((item) => item.mesh === target);
    if (!enemy) {
      return false;
    }

    const killed = enemy.damage(damage);
    if (killed) {
      this.scene.remove(enemy.mesh);
      this.enemies.splice(this.enemies.indexOf(enemy), 1);
      this.onKill();
    }
    return killed;
  }

  public getShootTargets(): THREE.Object3D[] {
    return this.enemies.map((enemy) => enemy.mesh);
  }

  private spawnEnemy(): void {
    let position = new THREE.Vector3(0, 0, 0);
    let validSpawn = false;

    while (!validSpawn) {
      position = new THREE.Vector3(
        randomRange(-WORLD_SIZE / 2 + 4, WORLD_SIZE / 2 - 4),
        0,
        randomRange(-WORLD_SIZE / 2 + 4, WORLD_SIZE / 2 - 4)
      );

      validSpawn = !this.blockedAreas.some(
        (box) =>
          position.x > box.min.x - 1 &&
          position.x < box.max.x + 1 &&
          position.z > box.min.z - 1 &&
          position.z < box.max.z + 1
      );
    }

    const enemy = new Enemy(position);
    this.enemies.push(enemy);
    this.scene.add(enemy.mesh);
  }
}
