import * as THREE from "three";
import { PLAYER_RADIUS } from "../utils/Constants";

export class CollisionSystem {
  constructor(private readonly wallBounds: THREE.Box3[]) {}

  public resolvePlayerMovement(
    current: THREE.Vector3,
    desired: THREE.Vector3
  ): THREE.Vector3 {
    const resolved = current.clone();
    resolved.x = desired.x;

    if (this.intersectsWalls(resolved)) {
      resolved.x = current.x;
    }

    resolved.z = desired.z;

    if (this.intersectsWalls(resolved)) {
      resolved.z = current.z;
    }

    resolved.y = desired.y;
    return resolved;
  }

  public intersectsWalls(position: THREE.Vector3): boolean {
    return this.wallBounds.some((box) => this.circleIntersectsBox(position, box));
  }

  public isTouching(
    a: THREE.Vector3,
    aRadius: number,
    b: THREE.Vector3,
    bRadius: number
  ): boolean {
    const distance = a.distanceTo(b);
    return distance <= aRadius + bRadius;
  }

  private circleIntersectsBox(position: THREE.Vector3, box: THREE.Box3): boolean {
    const closestX = THREE.MathUtils.clamp(position.x, box.min.x, box.max.x);
    const closestZ = THREE.MathUtils.clamp(position.z, box.min.z, box.max.z);
    const dx = position.x - closestX;
    const dz = position.z - closestZ;
    return dx * dx + dz * dz < PLAYER_RADIUS * PLAYER_RADIUS;
  }
}
