export declare const GLASS_DEFAULTS: Record<string, number | boolean>
export declare class LiquidGlass {
  constructor(root: HTMLElement, options?: Record<string, number | boolean>)
  start(): LiquidGlass
  setOptions(o: Record<string, number | boolean>): void
  scanGlass(): void
  destroy(): void
}
