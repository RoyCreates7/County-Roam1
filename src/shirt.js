import { canvasTexture, seeded } from './art.js'
// The upper half of the outfit atlas contains the shirt and sleeves.
export function resortShirt(base) {
  const rng = seeded(456)
  const t = canvasTexture(1024, 1024, (c) => {
    c.drawImage(base.image, 0, 0, 1024, 1024)
    c.fillStyle = '#182022'
    c.fillRect(0, 0, 1024, 414)
    c.save()
    c.beginPath()
    c.rect(0, 0, 1024, 414)
    c.clip()
    for (let i = 0; i < 310; i++) {
      c.save()
      c.translate(rng() * 1024, rng() * 450)
      c.rotate(rng() * 6.28)
      const size = 0.32 + rng() * 0.48
      c.scale(size, size)
      c.fillStyle = ['#b3a47d', '#7d9184', '#596c62', '#878b75'][i % 4]
      for (let j = 0; j < 9; j++) {
        c.rotate(0.7)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(12, -13, 4, -30)
        c.quadraticCurveTo(-6, -12, 0, 0)
        c.fill()
      }
      if (i % 3 === 0) {
        c.translate(14, 4)
        c.fillStyle = '#e6ddc9'
        for (let j = 0; j < 5; j++) {
          c.rotate(1.257)
          c.beginPath()
          c.ellipse(0, -6, 4, 8, 0, 0, 7)
          c.fill()
        }
        c.fillStyle = '#d99e48'
        c.fillRect(-2, -2, 4, 4)
      }
      c.restore()
    }
    c.restore()
  })
  t.flipY = base.flipY
  return t
}
