import fs from 'node:fs'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { vehicle } from '../src/vehicle.js'
globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      createRadialGradient: () => ({ addColorStop() {} }),
      fillRect() {},
      strokeRect() {},
      fillText() {},
    }),
  }),
}
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend()
  }
}
await R.init()
for (let i = 0; i < 3; i++) {
  const world = new R.World({ x: 0, y: -9.81, z: 0 })
  const { g } = vehicle(new T.Scene(), world, R, i, 0, 0, 0, 0xffffff)
  // Runtime wheels, registration and shadow have independent transforms.
  for (const m of [...g.children])
    if (m.isMesh && (m.material.map || m.position.y === -0.24)) g.remove(m)
  g.traverse((m) => {
    if (m.isMesh) m.geometry = mergeVertices(m.geometry, 1e-5)
  })
  const buffer = await new GLTFExporter().parseAsync(g, { binary: true })
  fs.writeFileSync('public/media/car' + i + '.glb', new Uint8Array(buffer))
  world.free()
}
