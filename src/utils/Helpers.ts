import * as THREE from "three";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function createBox(
  width: number,
  height: number,
  depth: number,
  color: number
): THREE.Mesh {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function flatten(vec: THREE.Vector3): THREE.Vector3 {
  return new THREE.Vector3(vec.x, 0, vec.z);
}
