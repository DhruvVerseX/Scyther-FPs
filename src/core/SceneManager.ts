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
    this.scene.add(this.camera);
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
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.82, roughness: 0.22 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 });

    // Main Receiver / Action
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.65), metalMat);
    receiver.position.set(0.32, -0.35, -0.65);

    // M14 Wood Stock (Long base)
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.8), woodMat);
    stock.position.set(0.32, -0.4, -0.45);
    
    // Buttstock (Tapered end)
    const butt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.35), woodMat);
    butt.position.set(0.32, -0.38, -0.15);

    // Barrel (Longer for Sniper)
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.85, 12), metalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0.32, -0.3, -1.25);

    // Scope Base
    const scopeMount = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.15), metalMat);
    scopeMount.position.set(0.32, -0.22, -0.65);

    // Sniper Scope (Cylindrical)
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.45, 16), metalMat);
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.set(0.32, -0.16, -0.6);

    // Scope Lenses (Neon Cyan for HUD feel)
    const lensMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
    const lensFront = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), lensMat);
    lensFront.position.set(0.32, -0.16, -0.825);
    lensFront.rotation.y = Math.PI;

    // Magazine
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.18), metalMat);
    mag.position.set(0.32, -0.5, -0.75);
    mag.rotation.x = 0.2;

    // Muzzle Flash Postion
    this.muzzleFlash.position.set(0.32, -0.3, -1.68);

    weaponGroup.add(receiver, stock, butt, barrel, scopeMount, scopeTube, lensFront, mag, this.muzzleFlash);
    this.camera.add(weaponGroup);
  }
}
