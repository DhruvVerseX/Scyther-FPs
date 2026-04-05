export class HealthComponent {
  public current: number;

  constructor(public readonly max: number) {
    this.current = max;
  }

  public damage(amount: number): number {
    this.current = Math.max(0, this.current - amount);
    return this.current;
  }

  public reset(): void {
    this.current = this.max;
  }

  public get isDead(): boolean {
    return this.current <= 0;
  }

  public get ratio(): number {
    return this.current / this.max;
  }
}
