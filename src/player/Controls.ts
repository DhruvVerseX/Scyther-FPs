import * as THREE from "three";
import { clamp } from "../utils/Helpers";

export class Controls {
  public readonly keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false
  };

  private readonly euler = new THREE.Euler(0, 0, 0, "YXZ");
  private readonly onMouseMove = (event: MouseEvent): void => {
    if (!this.isLocked) {
      return;
    }

    const movementX = event.movementX || 0;
    const movementY = event.movementY || 0;

    this.euler.setFromQuaternion(this.camera.quaternion);
    this.euler.y -= movementX * this.mouseSensitivity;
    this.euler.x -= movementY * this.mouseSensitivity;
    this.euler.x = clamp(this.euler.x, -Math.PI / 2, Math.PI / 2);
    this.camera.quaternion.setFromEuler(this.euler);
  };

  private readonly onPointerLockChange = (): void => {
    this.isLocked = document.pointerLockElement === this.target;
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    switch (event.code) {
      case "KeyW":
        event.preventDefault();
        this.keys.forward = true;
        break;
      case "KeyS":
        event.preventDefault();
        this.keys.backward = true;
        break;
      case "KeyA":
        event.preventDefault();
        this.keys.left = true;
        break;
      case "KeyD":
        event.preventDefault();
        this.keys.right = true;
        break;
      case "Space":
        event.preventDefault();
        this.keys.jump = true;
        break;
    }
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    switch (event.code) {
      case "KeyW":
        event.preventDefault();
        this.keys.forward = false;
        break;
      case "KeyS":
        event.preventDefault();
        this.keys.backward = false;
        break;
      case "KeyA":
        event.preventDefault();
        this.keys.left = false;
        break;
      case "KeyD":
        event.preventDefault();
        this.keys.right = false;
        break;
      case "Space":
        event.preventDefault();
        this.keys.jump = false;
        break;
    }
  };

  public isLocked = false;
  public mouseSensitivity = 0.0022;

  constructor(
    private readonly target: HTMLElement,
    private readonly camera: THREE.Camera
  ) {}

  public connect(): void {
    this.target.addEventListener("click", this.lock);
    document.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("keyup", this.onKeyUp);
  }

  public disconnect(): void {
    this.target.removeEventListener("click", this.lock);
    document.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
    document.removeEventListener("keydown", this.onKeyDown);
    document.removeEventListener("keyup", this.onKeyUp);
  }

  public consumeJump(): boolean {
    if (!this.keys.jump) {
      return false;
    }

    this.keys.jump = false;
    return true;
  }

  public lock = (): void => {
    this.target.tabIndex = 0;
    this.target.focus();
    void this.target.requestPointerLock();
  };
}
