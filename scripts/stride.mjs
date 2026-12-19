// Convert DeepMimic local rotations to sagittal joint angles for our rig.
// Invoke with walk and run motion files as arguments.
import fs from 'node:fs'
import { Quaternion, Vector3 } from 'three'
function convert(path) {
  const frames = JSON.parse(fs.readFileSync(path)).Frames.slice(0, -1)
  const mean = frames.reduce((sum, f) => sum + f[2], 0) / frames.length
  return frames.map((f) => {
    const q = (i) =>
      new Quaternion(f[i + 1], f[i + 2], f[i + 3], f[i]).normalize()
    const root = q(4),
      chest = root.clone().multiply(q(8))
    function angle(rotation) {
      const d = new Vector3(0, -1, 0).applyQuaternion(rotation)
      return Math.atan2(d.x, -d.y)
    }
    const a = [f[2] - mean, f[7] * 2, f[6] * 2, f[10] * 2]
    for (const i of [16, 30]) {
      const hip = angle(root.clone().multiply(q(i))),
        arm = angle(chest.clone().multiply(q(i + 9)))
      a.push(hip, hip + f[i + 4], arm, arm + f[i + 13])
    }
    return a.map((v) => +v.toFixed(4))
  })
}
fs.writeFileSync(
  'src/stride.json',
  JSON.stringify(process.argv.slice(2).map(convert)) + '\n',
)
