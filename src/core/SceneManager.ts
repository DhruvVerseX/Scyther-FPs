import * as THREE from "three";
import { FLOOR_Y, WORLD_SIZE } from "../utils/Constants";
import { createBox } from "../utils/Helpers";

export class SceneManager {
  public readonly scene = new THREE.Scene();
  public readonly camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  public readonly renderer = new THREE.WebGLRenderer({ antialias: true });
  public readonly wallBounds: THREE.Box3[] = [];
  public readonly muzzleFlash = new THREE.PointLight(0xffd089, 0, 12, 2);

  constructor(private readonly mount: HTMLElement) {
    this.scene.background = new THREE.Color(0x090909);
    this.scene.fog = new THREE.Fog(0x090909, 28, 95);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.domElement.tabIndex = 0;
    this.mount.append(this.renderer.domElement);

    this.setupLights();
    this.buildMap();
    this.buildWeaponModel();
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public resize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  private setupLights(): void {
    const ambient = new THREE.AmbientLight(0xfff1d6, 0.45);
    this.scene.add(ambient);

    const directional = new THREE.DirectionalLight(0xffe2b3, 1.6);
    directional.position.set(10, 20, 8);
    directional.castShadow = true;
    directional.shadow.mapSize.set(2048, 2048);
    directional.shadow.camera.near = 1;
    directional.shadow.camera.far = 60;
    this.scene.add(directional);
  }

  private buildMap(): void {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0x2f2a24,
        roughness: 0.94,
        metalness: 0.05
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(WORLD_SIZE, 20, 0x6f4d2d, 0x3f3125);
    grid.position.y = FLOOR_Y + 0.01;
    this.scene.add(grid);

    const walls = [
      { size: [WORLD_SIZE, 5, 1], position: [0, 2.5, -WORLD_SIZE / 2] },
      { size: [WORLD_SIZE, 5, 1], position: [0, 2.5, WORLD_SIZE / 2] },
      { size: [1, 5, WORLD_SIZE], position: [-WORLD_SIZE / 2, 2.5, 0] },
      { size: [1, 5, WORLD_SIZE], position: [WORLD_SIZE / 2, 2.5, 0] },
      { size: [14, 4, 2], position: [0, 2, 4] },
      { size: [2, 4, 18], position: [-14, 2, -10] },
      { size: [12, 4, 2], position: [18, 2, -16] },
      { size: [2, 4, 14], position: [12, 2, 16] },
      { size: [10, 4, 2], position: [-10, 2, 18] }
    ];

    for (const wallDef of walls) {
      const [width, height, depth] = wallDef.size;
      const wall = createBox(width, height, depth, 0x6c4a32);
      wall.position.set(
        wallDef.position[0],
        wallDef.position[1],
        wallDef.position[2]
      );
      this.scene.add(wall);
      this.wallBounds.push(new THREE.Box3().setFromObject(wall));
    }
  }

  private buildWeaponModel(): void {
    const weaponGroup = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x2f2f34, metalness: 0.65, roughness: 0.34 })
    );
    body.position.set(0.28, -0.28, -0.62);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.4, 16),
      new THREE.MeshStandardMaterial({ color: 0x151515, metalness: 0.8, roughness: 0.2 })
    );
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.28, -0.24, -0.92);

    const grip = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.2, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x87482d, roughness: 0.8 })
    );
    grip.position.set(0.23, -0.4, -0.52);
    grip.rotation.z = -0.28;

    this.muzzleFlash.position.set(0.28, -0.24, -1.08);
    weaponGroup.add(body, barrel, grip, this.muzzleFlash);
    this.camera.add(weaponGroup);
    this.scene.add(this.camera);
  }
}
