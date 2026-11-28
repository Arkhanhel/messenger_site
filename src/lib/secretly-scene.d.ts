export type TintName = 'violet' | 'pink' | 'green' | 'blue' | 'peach'
export declare const TINT: Record<TintName, [string, string, string]>
export declare class SecretlyScene {
  constructor(canvas: HTMLCanvasElement)
  start(): Promise<SecretlyScene>
  setTint(name: TintName | string): void
  setHero(on: boolean): void
  warp(): void
  destroy(): void
}
