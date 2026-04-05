import * as THREE from "three";
import { EnemyManager } from "../enemy/EnemyManager";
import { Controls } from "../player/Controls";
import { Player } from "../player/Player";
import { CollisionSystem } from "../systems/Collision";
import { ShootingSystem } from "../systems/Shooting";
import { HUD } from "../ui/HUD";
import { SceneManager } from "./SceneManager";

export class Game {
  private readonly sceneManager: SceneManager;
  private readonly controls: Controls;
  private readonly collisionSystem: CollisionSystem;
  private readonly player: Player;
  private readonly enemyManager: EnemyManager;
  private readonly shooting: ShootingSystem;
  private readonly hud: HUD;
  private readonly clock = new THREE.Clock();
  private animationFrame = 0;
  private killCount = 0;
  private hasStarted = false;
  private isGameOver = false;

  constructor(private readonly mount: HTMLElement) {
    this.sceneManager = new SceneManager(mount);
    this.controls = new Controls(
      this.sceneManager.renderer.domElement,
      this.sceneManager.camera
    );
    this.collisionSystem = new CollisionSystem(this.sceneManager.wallBounds);
    this.player = new Player(
      this.sceneManager.camera,
      this.controls,
      this.collisionSystem
    );
    this.hud = new HUD(mount, () => this.handlePrimaryAction());
    this.enemyManager = new EnemyManager(
      this.sceneManager.scene,
      this.sceneManager.wallBounds,
      () => {
        this.killCount += 1;
        this.hud.setKills(this.killCount);
      }
    );
    this.shooting = new ShootingSystem(
      this.sceneManager.camera,
      this.enemyManager,
      this.sceneManager.muzzleFlash,
      () => this.hud.pulseShot()
    );

    this.controls.connect();
    this.enemyManager.reset();
    this.hud.showStart();
    this.bindEvents();
  }

  public start(): void {
    this.clock.start();
    this.loop();
  }

  private bindEvents(): void {
    window.addEventListener("resize", this.onResize);
    document.addEventListener("mousedown", this.onMouseDown);
    document.addEventListener("pointerlockchange", this.onPointerLockChanged);
  }

  private onResize = (): void => {
    this.sceneManager.resize();
  };

  private onPointerLockChanged = (): void => {
    if (document.pointerLockElement === this.sceneManager.renderer.domElement) {
      this.hasStarted = true;
      if (!this.isGameOver) {
        this.hud.hideOverlay();
      }
    }
  };

  private onMouseDown = (event: MouseEvent): void => {
    if (event.button !== 0 || !this.controls.isLocked || this.isGameOver) {
      return;
    }

    this.shooting.shoot();
  };

  private loop = (): void => {
    this.animationFrame = window.requestAnimationFrame(this.loop);
    const delta = Math.min(this.clock.getDelta(), 0.05);

    if (this.hasStarted && !this.isGameOver) {
      this.hud.updateScoping(this.controls.keys.scoping);
      this.player.update(delta);
      this.enemyManager.update(delta, this.player.position, (amount) => {
        this.player.damage(amount);
        this.hud.setHealth(this.player.health.current, this.player.health.max);
        if (this.player.health.isDead) {
          this.triggerGameOver();
        }
      });
      this.shooting.update(delta);
      this.hud.setHealth(this.player.health.current, this.player.health.max);
    }

    this.sceneManager.render();
  };

  private triggerGameOver(): void {
    this.isGameOver = true;
    this.player.canMove = false;
    document.exitPointerLock();
    this.hud.showGameOver(this.killCount);
  }

  private handlePrimaryAction(): void {
    this.killCount = 0;
    this.hasStarted = true;
    this.isGameOver = false;
    this.player.reset();
    this.enemyManager.reset();
    this.hud.setKills(this.killCount);
    this.hud.setHealth(this.player.health.current, this.player.health.max);
    this.hud.hideOverlay();
    this.controls.lock();
  }
}
