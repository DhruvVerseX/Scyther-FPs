import * as THREE from "three";
import { clamp } from "../utils/Helpers";

export class Controls {
  public readonly keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    sprint: false,
    scoping: false
  };

  private yaw = 0;
  private pitch = 0;
  private readonly onMouseMove = (event: MouseEvent): void => {
    if (!this.isLocked) {
      return;
    }

    const movementX = event.movementX || 0;
    const movementY = event.movementY || 0;

    this.yaw -= movementX * this.mouseSensitivity;
    this.pitch -= movementY * this.mouseSensitivity;
    this.pitch = clamp(this.pitch, -Math.PI / 2, Math.PI / 2);
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  };

  private readonly onPointerLockChange = (): void => {
    this.isLocked = document.pointerLockElement === this.target;
  };

  private readonly onMouseDown = (event: MouseEvent): void => {
    if (event.button === 2) { // Right click
      this.keys.scoping = !this.keys.scoping;
    }
  };

  private readonly onContextMenu = (event: MouseEvent): void => {
    event.preventDefault();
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
      case "ShiftLeft":
      case "ShiftRight":
        this.keys.sprint = true;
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
      case "ShiftLeft":
      case "ShiftRight":
        this.keys.sprint = false;
        break;
    }
  };

  public isLocked = false;
  public mouseSensitivity = 0.0022;

  constructor(
    private readonly target: HTMLElement,
    private readonly camera: THREE.Camera
  ) {
    this.resetLook();
  }

  public connect(): void {
    this.target.addEventListener("click", this.lock);
    this.target.addEventListener("mousedown", this.onMouseDown);
    document.addEventListener("contextmenu", this.onContextMenu);
    document.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("keyup", this.onKeyUp);
  }

  public disconnect(): void {
    this.target.removeEventListener("click", this.lock);
    this.target.removeEventListener("mousedown", this.onMouseDown);
    document.removeEventListener("contextmenu", this.onContextMenu);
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

  public resetLook(): void {
    this.yaw = 0;
    this.pitch = 0;
    this.camera.rotation.set(0, 0, 0, "YXZ");
  }

  public lock = (): void => {
    this.target.tabIndex = 0;
    this.target.focus();
    this.target.requestPointerLock();
  };
}
