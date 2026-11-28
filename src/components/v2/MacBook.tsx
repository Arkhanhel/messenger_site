/* MacBook frame (lid with notch, menu bar, app window, hinge and base).
   All geometry is relative to the lid width (w), as in the design handoff. */
type Props = {
  src: string
  w?: number
  ratio?: number
  color?: 'Space Gray' | 'Silver' | 'Space Black'
  alt?: string
}

export default function MacBook({ src, w: W = 900, ratio = 1.6, color = 'Space Gray', alt = '' }: Props) {
  const dark = color === 'Space Black', gray = color === 'Space Gray'
  const TW = Math.round(W * 1.12), lidX = Math.round((TW - W) / 2)
  const HL = Math.round(W * 0.655), hgH = Math.max(3, W * 0.007), bH = Math.max(8, W * 0.024)
  const rim = Math.max(1.5, W * 0.0025)
  const bzS = W * 0.017, bzT = W * 0.02, bzB = W * 0.032
  const SW = W - 2 * rim - 2 * bzS, SH = HL - 2 * rim - bzT - bzB
  const mbH = SH * 0.034
  const padX = SW * 0.045, avH = SH - mbH - SH * 0.07
  let winW = SW - 2 * padX, winH = winW / ratio
  if (winH > avH) { winH = avH; winW = winH * ratio }
  const edge = gray ? 'linear-gradient(180deg, #a7aab0 0%, #74777d 45%, #4b4e53 100%)' : dark ? 'linear-gradient(180deg, #5a5c62 0%, #2c2d31 50%, #1a1b1e 100%)' : 'linear-gradient(180deg, #e9ebee 0%, #b9bcc2 50%, #8f9298 100%)'
  const base = gray ? 'linear-gradient(180deg, #c2c5ca 0%, #8d9096 28%, #62656a 68%, #3a3c40 100%)' : dark ? 'linear-gradient(180deg, #55575d 0%, #34353a 35%, #1f2023 75%, #111214 100%)' : 'linear-gradient(180deg, #f1f2f4 0%, #d3d5d9 30%, #a9acb2 70%, #74777d 100%)'
  const hinge = gray ? 'linear-gradient(180deg, #141518 0%, #3e4045 100%)' : dark ? 'linear-gradient(180deg, #0c0c0e 0%, #26272b 100%)' : 'linear-gradient(180deg, #2a2b2f 0%, #6d7076 100%)'
  const thumb = gray ? 'linear-gradient(180deg, #45474c 0%, #7c7f85 100%)' : dark ? 'linear-gradient(180deg, #16171a 0%, #2c2d31 100%)' : 'linear-gradient(180deg, #8d9096 0%, #c4c6cb 100%)'
  const TH = Math.round(HL + hgH + bH)
  const rLid = W * 0.03, rLidB = W * 0.006, rIn = W * 0.03 - rim, rScr = W * 0.012
  const mbF = Math.max(7, mbH * 0.56), mbG = SW * 0.016
  const winX = (SW - winW) / 2, winY = mbH + (SH - mbH - winH) / 2

  return (
    <div style={{ width: TW, height: TH, position: 'relative', direction: 'ltr' }}>
      <div style={{ position: 'absolute', left: '6%', right: '6%', bottom: -W * 0.03, height: W * 0.07, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.75), rgba(0,0,0,0))', filter: `blur(${W * 0.02}px)` }} />
      <div style={{ position: 'absolute', left: lidX, top: 0, width: W, height: HL, borderRadius: `${rLid}px ${rLid}px ${rLidB}px ${rLidB}px`, background: edge, padding: rim, boxShadow: '0 30px 60px rgba(0,0,0,0.45)' }}>
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: `${rIn}px ${rIn}px ${rLidB}px ${rLidB}px`, background: '#060607', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)' }}>
          <div style={{ position: 'absolute', left: bzS, right: bzS, top: bzT, bottom: bzB, borderRadius: `${rScr}px ${rScr}px 2px 2px`, overflow: 'hidden', background: 'radial-gradient(120% 90% at 20% 10%, #3a1d7a 0%, #1b0f3d 45%, #0a0718 100%)' }}>
            <div style={{ position: 'absolute', left: '-10%', top: '40%', width: '80%', height: '90%', background: 'radial-gradient(closest-side, rgba(255,120,80,0.35), rgba(255,120,80,0))' }} />
            <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: mbH, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${SW * 0.016}px`, background: 'rgba(10,8,20,0.55)', fontFamily: "-apple-system, 'SF Pro Text', system-ui, sans-serif", fontSize: mbF, color: 'rgba(255,255,255,0.92)', lineHeight: 1 }}>
              <div style={{ display: 'flex', gap: mbG, alignItems: 'center' }}><span style={{ fontWeight: 700 }}>Secretly</span><span>File</span><span>Edit</span><span>View</span><span>Window</span><span>Help</span></div>
              <div style={{ display: 'flex', gap: mbG, alignItems: 'center' }}><span>Tue 9:41</span></div>
            </div>
            <img src={src} alt={alt} loading="lazy" decoding="async" style={{ position: 'absolute', left: winX, top: winY, width: winW, height: winH, objectFit: 'contain', filter: `drop-shadow(0 ${W * 0.012}px ${W * 0.028}px rgba(0,0,0,0.6))`, maxWidth: 'none' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 30%, rgba(255,255,255,0) 45%)', pointerEvents: 'none' }} />
          </div>
          <div style={{ position: 'absolute', left: '50%', top: bzT, width: W * 0.12, height: W * 0.019, transform: 'translateX(-50%)', borderRadius: `0 0 ${W * 0.01}px ${W * 0.01}px`, background: '#060607' }}>
            <div style={{ position: 'absolute', left: '50%', top: '32%', width: W * 0.0065, height: W * 0.0065, transform: 'translateX(-50%)', borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #2a3550 0%, #0b0f18 60%, #000 100%)' }} />
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: lidX + W * 0.01, top: HL, width: W * 0.98, height: hgH, background: hinge }} />
      <div style={{ position: 'absolute', left: 0, top: HL + hgH, width: TW, height: bH, borderRadius: `${W * 0.004}px ${W * 0.004}px ${W * 0.03}px ${W * 0.03}px`, background: base, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.75), inset 0 -1px 0 rgba(0,0,0,0.35)' }}>
        <div style={{ position: 'absolute', left: '50%', top: 0, width: W * 0.14, height: bH * 0.32, transform: 'translateX(-50%)', borderRadius: `0 0 ${W * 0.01}px ${W * 0.01}px`, background: thumb }} />
      </div>
    </div>
  )
}
