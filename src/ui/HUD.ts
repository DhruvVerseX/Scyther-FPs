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

    this.overlayButton.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });

    this.overlayButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onPrimaryAction();
    });
    
    this.overlay.append(this.overlayTitle, this.overlayCopy, this.overlayButton);

    const scope = this.createScope();
    this.root.append(top, crosshair, this.overlay, scope);
    this.container.append(this.root);
  }

  public setHealth(value: number, max: number): void {
    const percentage = Math.max(0, Math.min(1, value / max));
    this.healthText.textContent = `${Math.ceil(value)}`;
    this.healthFill.style.transform = `scaleX(${percentage})`;
    this.healthGhost.style.transform = `scaleX(${percentage})`;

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
    this.root.classList.remove("has-started");
    this.overlay.classList.remove("hidden");
    this.overlayTitle.textContent = "SCYTHER";
    this.overlayCopy.textContent = "Engage the digital frontier. Precision Sniper Unit M14 identified. High damage output, low fire rate. Exterminate with extreme prejudice.";
    this.overlayButton.textContent = "Initialize";
  }

  public showGameOver(kills: number): void {
    this.root.classList.remove("has-started");
    this.overlay.classList.remove("hidden");
    this.overlayTitle.textContent = "CRITICAL FAILURE";
    this.overlayCopy.textContent = `Termination sequence complete. Data points collected: ${kills} hostiles neutralized with M14 Precision Gear.`;
    this.overlayButton.textContent = "Reboot";
  }

  public updateScoping(isScoping: boolean): void {
    if (isScoping) {
      this.root.classList.add("is-scoping");
    } else {
      this.root.classList.remove("is-scoping");
    }
  }

  public hideOverlay(): void {
    this.overlay.classList.add("hidden");
    this.root.classList.add("has-started");
  }

  private createScope(): HTMLElement {
    const scope = document.createElement("div");
    scope.className = "sniper-scope";

    const vignette = document.createElement("div");
    vignette.className = "scope-vignette";

    const reticle = document.createElement("div");
    reticle.className = "scope-reticle";

    const inner = document.createElement("div");
    inner.className = "scope-inner";

    const dot = document.createElement("div");
    dot.className = "scope-dot";

    const uiLeft = document.createElement("div");
    uiLeft.className = "scope-ui-left";
    uiLeft.innerHTML = "ELV: +12<br>WND: -04<br>HDG: 284&#176;";

    const uiRight = document.createElement("div");
    uiRight.className = "scope-ui-right";
    uiRight.innerHTML = "MAG: 10/10<br>CAL: 7.62<br>DIST: 0.8km";

    inner.append(dot);
    reticle.append(inner);
    scope.append(vignette, reticle, uiLeft, uiRight);
    return scope;
  }

  public pulseShot(): void {
    this.flash.style.opacity = "1";
    window.setTimeout(() => {
      this.flash.style.opacity = "0";
    }, 100);
  }
}
