/* Front-facing iPhone 17 Pro frame holding a real app screenshot.
   Geometry is relative to the width (w), as in the design handoff. */
type Props = {
  src?: string
  screens?: string[]
  active?: number
  w?: number
  alt?: string
  eager?: boolean
}

export default function SitePhone({ src = '/site/m-home.webp', screens, active = 0, w = 320, alt = '', eager = false }: Props) {
  const t = w * 0.013
  const b = w * 0.022
  const S = w - 2 * (t + b)
  const H = Math.round(S * 2622 / 1206 + 2 * (t + b))
  const R = w * 0.165
  const list = screens ?? [src]
  const bw = Math.max(2, w * 0.009)
  const btns = [
    { x: -bw + 0.5, y: H * 0.17, h: H * 0.04 },
    { x: -bw + 0.5, y: H * 0.245, h: H * 0.07 },
    { x: -bw + 0.5, y: H * 0.33, h: H * 0.07 },
    { x: w - 0.5, y: H * 0.27, h: H * 0.11 },
  ]
  const sh1 = Math.round(w * 0.14), sh2 = Math.round(w * 0.28), sh3 = Math.round(w * 0.06)

  return (
    <div className="sphone" style={{ width: w, height: H }}>
      {btns.map((o, i) => (
        <div key={i} className="sphone__btn" style={{ left: o.x, top: o.y, width: bw, height: o.h }} />
      ))}
      <div
        className="sphone__rim"
        style={{
          borderRadius: R, padding: t,
          boxShadow: `0 ${sh1}px ${sh2}px -${sh3}px rgba(0,0,0,0.75), 0 0 0 1px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(255,255,255,0.22), inset 0 1px 1px rgba(255,255,255,0.45)`,
        }}
      >
        <div className="sphone__bezel" style={{ borderRadius: R - t, padding: b }}>
          <div className="sphone__screen" style={{ borderRadius: R - t - b }}>
            {list.map((s, i) => (
              <img
                key={s}
                className="sphone__shot"
                src={s}
                alt={i === active ? alt : ''}
                aria-hidden={i === active ? undefined : true}
                loading={i === 0 || eager ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                width={720}
                height={1564}
                style={{ opacity: i === active ? 1 : 0, transform: `scale(${i === active ? 1 : 1.04})` }}
              />
            ))}
            <div className="sphone__island" />
            <div className="sphone__glare" />
            <div className="sphone__vig" style={{ borderRadius: R - t - b }} />
          </div>
        </div>
      </div>
    </div>
  )
}
