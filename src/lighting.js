import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import * as T from 'three'
import { V, clamp, canvasTexture } from './art'
export function lighting(scene, s) {
  const sun = new T.DirectionalLight(0xffddb7, 3),
    sky = new T.HemisphereLight(0xc2ddff, 0xc0a98b, 1.7)
  scene.add(sun, sun.target, sky)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {
    left: -28,
    right: 28,
    top: 28,
    bottom: -28,
    near: 0.2,
    far: 155,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.021
  sun.shadow.bias = -0.0003
  scene.fog = new T.FogExp2(0xffecd5, 0.0058)
  const env = canvasTexture(256, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    ;['#6acaff', '#fff', '#667484', '#333'].forEach((v, i) =>
      g.addColorStop([0, 0.48, 0.5, 1][i], v),
    )
    c.fillStyle = g
    c.fillRect(0, 0, 256, 128)
    for (let i = 0; i < 256; i += 6) {
      c.fillStyle = i % 5 === 0 ? '#ccd6d1' : '#344454'
      c.fillRect(i, 55 + Math.sin(i * 3) * 4, 5, 8)
    }
    c.fillStyle = '#fffef1'
    c.fillRect(61, 21, 9, 38)
  })
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  new HDRLoader().load(import.meta.env.BASE_URL + 'media/sky.hdr', (t) => {
    t.mapping = T.EquirectangularReflectionMapping
    scene.environment = t
    env.dispose()
  })
  // Pool the street lighting into a single instanced set of additive decals.
  const poolTex = canvasTexture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#ffc486')
    g.addColorStop(1, '#000000')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const pool = new T.MeshBasicMaterial({
    map: poolTex,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const pools = new T.InstancedMesh(
    new T.PlaneGeometry(10, 10).rotateX(-Math.PI / 2),
    pool,
    8,
  )
  let k = 0
  for (const x of [-24, 24])
    for (const z of [-24, 24])
      for (const side of [-1, 1]) {
        pools.setMatrixAt(
          k++,
          new T.Matrix4().makeTranslation(x + side * 18.47, 0.11, z + 2),
        )
      }
  scene.add(pools)
  const clouds = canvasTexture(1024, 256, (c) => {
    c.filter = 'blur(1.8px)'
    c.fillStyle = 'rgba(255,255,255,.16)'
    for (let i = 0; i < 24; i++) {
      let x = Math.random() * 1024,
        y = 125 - Math.random() * 36
      for (let j = 0; j < 32; j++) {
        c.beginPath()
        c.ellipse(
          x + Math.random() * 68,
          y - Math.random() * 10,
          3 + Math.random() * 11,
          1 + Math.random() * 4,
          0,
          0,
          7,
        )
        c.fill()
      }
    }
  })
  clouds.wrapS = T.RepeatWrapping
  const uniforms = {
    clouds: { value: clouds },
    top: { value: new T.Color() },
    low: { value: scene.fog.color },
    dir: { value: V() },
  }
  const dome = new T.Mesh(
    new T.SphereGeometry(230, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms,
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform sampler2D clouds;uniform vec3 top,low,dir;void main(){
 vec3 n=normalize(v);float d=max(dot(n,dir),0.);
 gl_FragColor=vec4(mix(low,top,smoothstep(-.08,.37,n.y))+vec3(1.,.67,.32)*(pow(d,35.)*.6+smoothstep(.9992,.9995,d)*4.),1.);
 float mask=texture2D(clouds,vec2(atan(n.z,n.x)*.15915+.5,n.y*.55+.5)).a;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,low*1.47,mask*.78);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(dome)
  return (time, p) => {
    const a = ((time - 6) * Math.PI) / 12,
      h = Math.sin(a),
      day = clamp(h * 4 + 0.35, 0, 1)
    dome.position.copy(p)
    sun.target.position.copy(p)
    uniforms.dir.value.set(Math.cos(a), h, 0.55).normalize()
    sun.position.copy(p).addScaledVector(uniforms.dir.value, 70)
    const warmth = 1 - clamp(h * 1.38, 0, 1)
    sun.color.setRGB(1, 0.9 - 0.35 * warmth, 0.78 - 0.5 * warmth)
    sun.intensity = 4.85 * day
    sky.intensity = 0.33 + day * 0.54
    scene.environmentIntensity = 0.13 + day * 0.44
    uniforms.top.value.set(0x101834).lerp(new T.Color(0x5d8399), day)
    scene.fog.color
      .set(0x273451)
      .lerp(
        new T.Color(0xffb175).lerp(
          new T.Color(0xc8ebff),
          clamp((h - 0.08) * 3, 0, 1),
        ),
        day,
      )
    pool.opacity = (1 - day) * 0.39
    pools.visible = day < 0.99
    s.bulbs.emissiveIntensity = (1 - day) * 4
    return day < 0.54
  }
}
