import {
  CircleGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three'
import { flavors } from './flavors'
import { createGum, smooth } from './gum'

export function createTin(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const camera = new PerspectiveCamera(20, 1, 0.1, 20)
  camera.position.z = 7.3
  const scene = new Scene()
  const body = new Group()
  const cap = new Group()
  const gum = createGum()
  scene.add(body, cap, gum.batch)
  const metal = new ShaderMaterial({
    vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        varying float inner;
        void main() {
          vNormal = normalMatrix * normal;
          inner=1.-smoothstep(.88,.947,length(position.xz));
          vec4 pos = modelViewMatrix * vec4(position,1.);
          vPos = pos.xyz;
          gl_Position = projectionMatrix * pos;
        }`,
    // Softboxes and black flags reflected in brushed metal.
    fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        varying float inner;
        void main() {
          vec3 r = reflect(normalize(vPos),normalize(vNormal));
          float t = r.y * .83 + r.x * .21 + r.z * .16;
          float light = .28 + .24 * sin(t*7.0) + .18 * cos(t*15.);
          light += .8 * smoothstep(.29,.34,t) * (1.-smoothstep(.48,.72,t));
          light += .7 * exp(-pow(abs(t+.4)*9.,2.));
          light += .56 * exp(-pow(abs(t+.83)*24.,2.));
          light *= .12+.88*smoothstep(-.18,-.07,t);
          light += .12 + .26 * (1.-smoothstep(-.42,-.19,t));
          vec3 shade = vec3(.96,.97,1.)*light + vec3(.14,.08,.08)*max(-r.y,0.);
          gl_FragColor = vec4(mix(shade,shade*.08+vec3(.11,.065,.09),inner*step(0.,vNormal.z)),1.);
        }`,
  })
  // Closed profiles include the return walls and the underside of the lid.
  const walls: LatheGeometry[] = []
  function turn(group: Group, profile: number[][]) {
    const geo = new LatheGeometry(
      profile.map(([r, y]) => new Vector2(r, y)),
      128,
    )
    walls.push(geo)
    const part = new Mesh(geo, metal)
    part.rotation.x = Math.PI / 2
    group.add(part)
  }
  turn(body, [
    [0, -0.224],
    [0.98, -0.224],
    [0.997, -0.215],
    [1, -0.204],
    [0.997, -0.194],
    [0.977, -0.18],
    [0.975, -0.168],
    [0.975, 0.012],
    [0.963, 0.026],
    [0.964, 0.098],
    [0.969, 0.128],
    [0.969, 0.147],
    [0.96, 0.156],
    [0.944, 0.159],
    [0.934, 0.147],
    [0.931, 0.125],
    [0.931, -0.16],
    [0.9, -0.19],
    [0, -0.19],
  ])
  turn(cap, [
    [0, 0.205],
    [0.97, 0.205],
    [0.977, 0.185],
    [0.977, 0.045],
    [0.984, 0.033],
    [0.995, 0.037],
    [1, 0.05],
    [0.996, 0.06],
    [0.992, 0.17],
    [1, 0.185],
    [1, 0.206],
    [0.996, 0.217],
    [0.985, 0.224],
    [0.93, 0.224],
  ])
  const face = new Mesh(new CircleGeometry(0.988, 128), new MeshBasicMaterial())
  face.position.z = 0.225
  cap.add(face)

  const loader = new TextureLoader()
  const textures = new Map<number, Promise<Texture>>()
  let compact = false
  let flavor = 0
  function load(index: number) {
    if (!textures.has(index)) {
      textures.set(
        index,
        loader.loadAsync(flavors[index].tin).then((map) => {
          map.colorSpace = SRGBColorSpace
          map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
          return map
        }),
      )
    }
    return textures.get(index)!
  }
  return {
    load,
    apply(index: number, map: Texture) {
      flavor = index
      face.material.map = map
      face.material.needsUpdate = true
    },
    resize() {
      // Extra canvas on the left gives the flying pieces room without
      // changing the camera or the closed packshot's original proportions.
      const size = canvas.parentElement!.clientWidth
      const { clientWidth: w, clientHeight: h, offsetLeft: left, offsetTop: top } = canvas
      compact = w / size < 1.6
      camera.setViewOffset(size, size, left, top, w, h)
      const ratio = Math.min(2, Math.max(1, devicePixelRatio), Math.sqrt(1750000 / (w * h)))
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    },
    render(dx: number, dy: number, spin: number, progress: number, wholeSpin: boolean) {
      if (wholeSpin) progress *= 1 - smooth(Math.abs(Math.sin(spin / 2)), 0, 0.62)
      const shift = smooth(progress, 0, 0.62)
      const lift = smooth(progress, 0.028, 0.25)
      const slide = smooth(progress, 0.115, 0.56)
      const release = smooth(progress, 0.5, 0.95)
      const wind = Math.sin(Math.PI * smooth(progress, 0, 0.23))
      const swing = Math.sin(Math.PI * slide)
      const scale = 1 - 0.23 * shift
      const x = -0.31 + dy + 0.18 * shift
      const y = -0.41 + dx + 0.02 * shift
      const z = 0.1 + 0.16 * shift
      const turning = Math.sin(spin / 2) ** 2
      body.position.set(-0.33 * shift, -0.13 * shift, -0.08 * shift)
      body.rotation.set(x, y + (wholeSpin ? spin : 0), z, 'ZXY')
      body.scale.setScalar(scale)
      cap.scale.setScalar(scale - 0.07 * slide)
      cap.position.copy(body.position)
      cap.position.x += 0.77 * slide - 0.045 * swing - 0.06 * wind
      cap.position.y += 0.05 * wind + 0.12 * swing - 0.19 * slide - 0.055 * release
      cap.position.z += 0.77 * lift + 0.18 * swing - 0.09 * release + (wholeSpin ? 0 : 1.1 * turning)
      cap.rotation.set(
        x + 0.28 * slide + 0.08 * swing,
        y + spin + 0.69 * slide,
        z + 0.17 * wind - 0.46 * slide + 0.045 * release,
        'ZXY',
      )
      gum.batch.visible = progress > 0.025
      if (gum.batch.visible) gum.update(body, progress, compact, flavor)
      renderer.render(scene, camera)
    },
    dispose() {
      for (const map of textures.values()) map.then((t) => t.dispose()).catch(() => {})
      gum.dispose()
      for (const g of walls) g.dispose()
      face.geometry.dispose()
      face.material.dispose()
      metal.dispose()
      renderer.dispose()
    },
  }
}
