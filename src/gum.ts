import { Color, Group, InstancedMesh, Object3D, ShaderMaterial, Vector3, MathUtils } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { flavors } from './flavors'

export const smooth = MathUtils.smoothstep

// End points in camera space. The leftward stream follows the juice ribbon;
// on a narrow screen it fans upward instead, above the flavor buttons.
const flights = [
  // delay, wide x/y, narrow x/y, arc height, depth, tumble
  [0, -2.49, 0.22, -1.3, 0.54, 0.42, 1.05, 3.8],
  [0.037, -1.94, 0.37, -0.82, 1.01, 0.57, 1.42, -2.9],
  [0.079, -1.47, 0.78, -0.36, 1.02, 0.16, 0.75, 2.4],
  [0.12, -1.32, -0.37, -1.14, -0.38, 0.46, 1.13, -3.6],
  [0.147, -0.76, 0.97, 0.21, 1.06, 0.22, 1.24, 2.8],
  [0.2, -1.04, 0.16, -1.02, 0.24, 0.31, 0.92, 3.65],
  [0.23, -0.38, 0.55, -0.36, 0.64, 0.24, 1.3, -1.43],
  [0.28, -0.94, -0.63, -0.75, -0.91, 0.37, 0.87, -3.1],
]

// Two packed layers, with their centers staggered. The top pieces leave
// from the exposed edge first as the lid clears the mouth of the tin.
const seats = [
  [-0.72, 0.27, 1.16],
  [-0.43, 0.61, 0.41],
  [-0.1, 0.76, -0.13],
  [-0.744, -0.13, 1.68],
  [0.28, 0.69, -0.38],
  [-0.35, 0.2, 0.16],
  [0.02, 0.36, -0.66],
  [-0.57, -0.47, 0.84],
  [0.6, 0.43, 0.98],
  [0.77, 0.08, 1.34],
  [0.71, -0.3, 1.12],
  [0.41, -0.61, 0.62],
  [0.03, -0.74, 0.07],
  [-0.3, -0.67, -0.38],
  [0.38, 0.09, 1.18],
  [-0.34, -0.16, 0.33],
  [0.02, -0.02, -0.2],
  [0.3, -0.31, -0.27],
  [-0.1, -0.39, 0.18],
]

// Offset rows on the bottom prevent open gaps when the top layer lifts.
const bed = [3, 4, 5, 5, 4, 3].flatMap((count, row) =>
  Array.from({ length: count }, (_, col) => [
    (col - (count - 1) / 2) * 0.34,
    (row - 2.5) * 0.274,
    Math.sin(row * 5 + col * 11) * 0.47,
  ]),
)
const packed = [...seats, ...bed]

export function createGum() {
  const geometry = new RoundedBoxGeometry(0.36, 0.265, 0.158, 3, 0.077)
  // Slight crown on both faces makes a soft pillow shape.
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i) / 0.18,
      y = positions.getY(i) / 0.1325
    const normal = geometry.attributes.normal
    normal.setXYZ(i, normal.getX(i) + 0.29 * x, normal.getY(i) + 0.32 * y, normal.getZ(i))
    positions.setZ(i, positions.getZ(i) * (1 + 0.29 * (1 - x * x) * (1 - y * y)))
  }

  const tint = new Color()
  const material = new ShaderMaterial({
    uniforms: { tint: { value: tint } },
    vertexShader: `
      varying vec3 vNormal, vPosition, vLocal;
      varying float vLight;
      void main(){
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position,1.);
        vNormal = normalMatrix * mat3(instanceMatrix) * normal;
        vPosition=mv.xyz;
        vLocal=position;
        vLight=instanceColor.r;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform vec3 tint;
      varying vec3 vNormal, vPosition, vLocal;
      varying float vLight;
      void main(){
        vec3 n=normalize(vNormal);
        vec3 eye=normalize(-vPosition);
        vec3 light=normalize(vec3(-.44,.78,.62));
        vec3 h=normalize(eye+light);
        float diffuse=.5+.5*dot(n,light);
        float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
        float spec=pow(max(0.,dot(n,h)),36.);
        float grain=fract(sin(dot(floor(vLocal*540.),vec3(73.1,14.7,51.3)))*1532.21);
        vec3 paint=mix(tint,vec3(1.),.055+.58*diffuse*diffuse*diffuse);
        paint*=.26+.86*diffuse;
        paint+=spec*.29+rim*.17+(grain-.5)*.034;
        float ao=mix(.43,1.,smoothstep(-.075,.061,vLocal.z));
        gl_FragColor=vec4(paint*vLight*mix(ao,1.,smoothstep(.83,1.,vLight)),1.);
        #include <colorspace_fragment>
      }`,
  })
  const batch = new InstancedMesh(geometry, material, packed.length)
  batch.frustumCulled = false
  const piece = new Object3D()
  const shade = new Color()
  const start = new Vector3()
  const end = new Vector3()
  const scale = new Vector3()
  const colors = flavors.map((f) => new Color(f.color))
  return {
    batch,
    update(body: Group, progress: number, compact: boolean, flavor: number) {
      tint.copy(colors[flavor])
      body.updateWorldMatrix(true, false)
      body.getWorldScale(scale)
      for (let i = 0; i < batch.count; i++) {
        const bottom = i >= seats.length
        const [x, y, theta] = packed[i]
        const path = bottom ? undefined : flights[i]
        start.set(x, y, bottom ? -0.108 : 0.061).applyMatrix4(body.matrixWorld)
        piece.position.copy(start)
        piece.rotation.set(0.25 * Math.sin(i * 17), 0.28 * Math.cos(i * 13), theta)
        piece.quaternion.premultiply(body.quaternion)
        let brightness = bottom ? 0.53 + 0.11 * Math.cos(i * 25.55) : 0.84 + 0.06 * Math.sin(i * 23)
        let size = scale.x * (bottom ? 0.966 : 1.04)
        if (path) {
          const [delay, wx, wy, nx, ny, lift, z, turn] = path
          const t = smooth(progress, 0.28 + delay, 0.75 + delay * 0.81)
          const arc = 4 * t * (1 - t)
          const perspective = 1 - z / 7.3
          end.set((compact ? nx : wx) * perspective, (compact ? ny : wy) * perspective, z)
          piece.position.lerp(end, t)
          piece.position.y += lift * arc * (compact ? 0.63 : 1)
          piece.position.z += 0.68 * arc
          piece.rotateX(t * turn)
          piece.rotateY(t * turn * 0.62)
          piece.rotateZ(t * turn * 0.87)
          size *= 1 + t * (-0.12 + 0.12 * Math.cos(i * 3.7))
          brightness += (1 - brightness) * smooth(t, 0, 0.35)
        }
        piece.scale.setScalar(size)
        piece.updateMatrix()
        batch.setMatrixAt(i, piece.matrix)
        batch.setColorAt(i, shade.setScalar(brightness))
      }
      batch.instanceMatrix.needsUpdate = true
      batch.instanceColor!.needsUpdate = true
    },
    dispose() {
      batch.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
