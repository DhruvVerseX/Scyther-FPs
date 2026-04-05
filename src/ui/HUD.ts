export class HUD {
  private readonly root = document.createElement("div");
  private readonly healthFill = document.createElement("div");
  private readonly healthGhost = document.createElement("div");
  private readonly healthText = document.createElement("div");
  private readonly killText = document.createElement("div");
  private readonly overlay = document.createElement("div");
  private readonly overlayTitle = document.createElement("h1");
  private readonly overlayCopy = document.createElement("p");
  private readonly overlayButton = document.createElement("button");
  private readonly flash = document.createElement("div");

  private lowHealthActive = false;

  constructor(private readonly container: HTMLElement, onPrimaryAction: () => void) {
    this.root.className = "hud-root";
    this.flash.className = "flash";
    this.root.append(this.flash);

    const top = document.createElement("div");
    top.className = "hud-top";

    // HEALTH PANEL
    const healthPanel = document.createElement("div");
    healthPanel.className = "hud-panel";

    const label = document.createElement("div");
    label.className = "hud-label";
    label.textContent = "Vitality";

    const healthValContainer = document.createElement("div");
    healthValContainer.className = "hud-value-container";

    this.healthText.className = "hud-value";
    this.healthText.textContent = "100";
    
    healthValContainer.append(this.healthText);

    const bar = document.createElement("div");
    bar.className = "hud-bar";
    
    this.healthGhost.className = "hud-bar-ghost";
    this.healthFill.className = "hud-bar-fill";
    
    bar.append(this.healthGhost, this.healthFill);

    healthPanel.append(label, healthValContainer, bar);

    // KILL PANEL
    const killPanel = document.createElement("div");
    killPanel.className = "hud-panel";

    const killLabel = document.createElement("div");
    killLabel.className = "hud-label";
    killLabel.textContent = "Eliminations";

    const killValContainer = document.createElement("div");
    killValContainer.className = "hud-value-container";

    this.killText.className = "hud-value";
    this.killText.textContent = "0";
    
    killValContainer.append(this.killText);

    killPanel.append(killLabel, killValContainer);

    top.append(healthPanel, killPanel);

    // CROSSHAIR
    const crosshair = document.createElement("div");
    crosshair.className = "crosshair";
    
    const hLine = document.createElement("div");
    hLine.className = "crosshair-h";
    hLine.innerHTML = '<div class="crosshair-segment"></div><div class="crosshair-segment"></div>';
    
    const vLine = document.createElement("div");
    vLine.className = "crosshair-v";
    vLine.innerHTML = '<div class="crosshair-segment"></div><div class="crosshair-segment"></div>';
    
    crosshair.append(hLine, vLine);

    // OVERLAY
    this.overlay.className = "hud-center-card";
    this.overlayTitle.className = "hud-title";
    this.overlayCopy.className = "hud-copy";
    this.overlayButton.className = "hud-button";
    this.overlayButton.type = "button";
    this.overlayButton.textContent = "Start";
    
    this.overlayButton.addEventListener("click", () => {
      onPrimaryAction();
    });
    
    this.overlay.append(this.overlayTitle, this.overlayCopy, this.overlayButton);

    this.root.append(top, crosshair, this.overlay);
    this.container.append(this.root);
  }

  public setHealth(value: number, max: number): void {
    const percentage = Math.max(0, Math.min(1, value / max));
    this.healthText.textContent = `${Math.ceil(value)}`;
    this.healthFill.style.transform = `scaleX(${percentage})`;
    this.healthGhost.style.transform = `scaleX(${percentage})`;

    // Low health effect
    if (percentage < 0.3 && !this.lowHealthActive) {
      this.lowHealthActive = true;
      this.root.classList.add("low-health");
    } else if (percentage >= 0.3 && this.lowHealthActive) {
      this.lowHealthActive = false;
      this.root.classList.remove("low-health");
    }
  }

  public setKills(kills: number): void {
    this.killText.textContent = kills < 10 ? `0${kills}` : `${kills}`;
  }

  public showStart(): void {
    this.overlay.classList.remove("hidden");
    this.overlayTitle.textContent = "SCYTHER";
    this.overlayCopy.textContent = "Engage the digital frontier. Neutralize all rogue entities. Precision is your only ally.";
    this.overlayButton.textContent = "Initialize";
  }

  public showGameOver(kills: number): void {
    this.overlay.classList.remove("hidden");
    this.overlayTitle.textContent = "CRITICAL FAILURE";
    this.overlayCopy.textContent = `Termination sequence complete. Data points collected: ${kills} hostiles neutralized.`;
    this.overlayButton.textContent = "Reboot";
  }

  public hideOverlay(): void {
    this.overlay.classList.add("hidden");
  }

  public pulseShot(): void {
    this.flash.style.opacity = "1";
    window.setTimeout(() => {
      this.flash.style.opacity = "0";
    }, 100);
  }
}

