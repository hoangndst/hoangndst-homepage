'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import {
  ACESFilmicToneMapping,
  Box3,
  Group,
  Material,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PointLight,
  Vector3,
} from 'three'

const MODEL_URL = '/static/images/gopher-mainframe.glb'
const DIORAMA_ROOT = 'DioramaRoot'
const CAMERA_FOV = 38
// Viewer full-scene camera. Fit the loaded model so reels, dome, and gophers stay in frame.
const FULL_SCENE_POSITION: [number, number, number] = [0, 3.1, 11.4]
const FULL_SCENE_TARGET: [number, number, number] = [0, 1.85, 0]
const REFERENCE_ASPECT = 1.45
const FIT_PADDING = 1.04
const FIT_MARGIN = 0.9
const VIEW_DIRECTION = new Vector3(...FULL_SCENE_POSITION)
  .sub(new Vector3(...FULL_SCENE_TARGET))
  .normalize()

const boxCorners = (box: Box3) => {
  const corners: Vector3[] = []
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        corners.push(new Vector3(x, y, z))
      }
    }
  }
  return corners
}

const cameraPositionFor = (aspect: number): [number, number, number] => {
  const scale = aspect < REFERENCE_ASPECT ? REFERENCE_ASPECT / Math.max(aspect, 0.4) : 1
  return [FULL_SCENE_POSITION[0], FULL_SCENE_POSITION[1], FULL_SCENE_POSITION[2] * scale]
}

const fittedDistanceFor = (aspect: number) => {
  const [x, y, z] = cameraPositionFor(aspect)
  return Math.hypot(x - FULL_SCENE_TARGET[0], y - FULL_SCENE_TARGET[1], z - FULL_SCENE_TARGET[2])
}

const fittedViewFor = (
  root: Object3D | undefined,
  camera: PerspectiveCamera,
  width: number,
  height: number
) => {
  const aspect = width / Math.max(height, 1)
  if (!root) {
    return {
      target: new Vector3(...FULL_SCENE_TARGET),
      distance: fittedDistanceFor(aspect),
      position: new Vector3(...cameraPositionFor(aspect)),
    }
  }

  const box = new Box3().setFromObject(root)
  const target = box.getCenter(new Vector3())
  const corners = boxCorners(box)
  const previousPosition = camera.position.clone()
  const previousQuaternion = camera.quaternion.clone()
  const previousAspect = camera.aspect

  camera.aspect = aspect
  camera.updateProjectionMatrix()

  const fits = (distance: number) => {
    camera.position.copy(target).addScaledVector(VIEW_DIRECTION, distance)
    camera.lookAt(target)
    camera.updateMatrixWorld(true)
    return corners.every((corner) => {
      const projected = corner.clone().project(camera)
      return Math.abs(projected.x) <= FIT_MARGIN && Math.abs(projected.y) <= FIT_MARGIN
    })
  }

  let low = 2
  let high = 40
  for (let step = 0; step < 18; step += 1) {
    const mid = (low + high) / 2
    if (fits(mid)) high = mid
    else low = mid
  }

  camera.position.copy(previousPosition)
  camera.quaternion.copy(previousQuaternion)
  camera.aspect = previousAspect
  camera.updateProjectionMatrix()

  const distance = high * FIT_PADDING
  return {
    target,
    distance,
    position: target.clone().addScaledVector(VIEW_DIRECTION, distance),
  }
}

type SceneParts = {
  root: Group
  leftDial: Object3D | null
  rightDial: Object3D | null
  leftReel: Object3D | null
  rightReel: Object3D | null
  brain: Object3D | null
  brainMaterials: MeshStandardMaterial[]
  punchMaterial: MeshStandardMaterial | null
  arc: Object3D | null
  bug: Object3D | null
  bugWings: Object3D[]
  cyan: Object3D | null
  purple: Object3D | null
  pink: Object3D | null
  cyanPupils: Object3D[]
  purplePupils: Object3D[]
  pinkPupils: Object3D[]
  purpleRightArm: Object3D | null
  pinkLeftArm: Object3D | null
  cyanBaseY: number
  purpleBaseY: number
  pinkBaseY: number
  pinkLeftArmBaseX: number
}

const isStandardMaterial = (material: Material): material is MeshStandardMaterial =>
  'roughness' in material && 'metalness' in material

const cloneScene = (source: Group) => {
  const root = source.clone(true)
  root.traverse((object) => {
    const mesh = object as Mesh
    if (!mesh.isMesh || !mesh.material) return

    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    const cloned = materials.map((material) => {
      const next = material.clone()
      if ('wireframe' in next) next.wireframe = false
      return next
    })
    mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0]
    mesh.castShadow = true
    mesh.receiveShadow = true
  })
  return root
}

const pupilPivots = (gopher: Object3D | null) => {
  if (!gopher) return []
  const pivots: Object3D[] = []
  gopher.traverse((object) => {
    if (object.children.length !== 2) return
    const meshes = object.children.filter((child) => (child as Mesh).isMesh) as Mesh[]
    if (meshes.length !== 2) return
    const glossy = meshes.some((mesh) => {
      const material = mesh.material
      return !Array.isArray(material) && isStandardMaterial(material) && material.roughness < 0.2
    })
    if (glossy) pivots.push(object)
  })
  return pivots
}

const armHolding = (gopher: Object3D | null, name: string) => {
  if (!gopher) return null
  let found: Object3D | null = null
  gopher.traverse((object) => {
    if (object.getObjectByName(name)) found = object.parent
  })
  return found
}

const armOnSide = (gopher: Object3D | null, side: 'left' | 'right') => {
  if (!gopher) return null
  const arms = gopher.children.filter(
    (child) => child.children.length === 1 && (child.children[0] as Mesh).isMesh
  )
  if (arms.length < 2) return null
  return arms.reduce((chosen, arm) =>
    side === 'left'
      ? arm.position.x < chosen.position.x
        ? arm
        : chosen
      : arm.position.x > chosen.position.x
        ? arm
        : chosen
  )
}

function MainframeModel() {
  const gltf = useGLTF(MODEL_URL)
  const arcLight = useRef<PointLight>(null)

  const sceneParts = useMemo<SceneParts>(() => {
    const root = cloneScene(gltf.scene)
    root.name = DIORAMA_ROOT
    const brain = root.getObjectByName('ProceduralBrain') ?? null
    const brainMaterials: MeshStandardMaterial[] = []
    brain?.traverse((object) => {
      const mesh = object as Mesh
      if (!mesh.isMesh) return
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((material) => {
        if (isStandardMaterial(material)) brainMaterials.push(material)
      })
    })

    const punch = root.getObjectByName('PunchCardStrip') as Mesh | undefined
    const punchMaterial =
      punch && !Array.isArray(punch.material) && isStandardMaterial(punch.material)
        ? punch.material
        : null

    const bug = root.getObjectByName('TapeBug') ?? null
    const cyan = root.getObjectByName('CyanGopher') ?? null
    const purple = root.getObjectByName('PurpleGopher') ?? null
    const pink = root.getObjectByName('PinkGopher') ?? null
    const pinkLeftArm = armOnSide(pink, 'left')

    return {
      root,
      leftDial: root.getObjectByName('LeftDial') ?? null,
      rightDial: root.getObjectByName('RightDial') ?? null,
      leftReel: root.getObjectByName('LeftReelWheel') ?? null,
      rightReel: root.getObjectByName('RightReelWheel') ?? null,
      brain,
      brainMaterials,
      punchMaterial,
      arc: root.getObjectByName('ElectricArcCore') ?? null,
      bug,
      bugWings: bug ? bug.children.slice(-2) : [],
      cyan,
      purple,
      pink,
      cyanPupils: pupilPivots(cyan),
      purplePupils: pupilPivots(purple),
      pinkPupils: pupilPivots(pink),
      purpleRightArm: armHolding(purple, 'MagnifyingGlass'),
      pinkLeftArm,
      cyanBaseY: cyan?.position.y ?? 0,
      purpleBaseY: purple?.position.y ?? 0,
      pinkBaseY: pink?.position.y ?? 1.12,
      pinkLeftArmBaseX: pinkLeftArm?.rotation.x ?? -0.45,
    }
  }, [gltf.scene])
  const parts = useRef(sceneParts)

  useEffect(() => {
    parts.current = sceneParts
  }, [sceneParts])

  useFrame(({ clock }) => {
    const current = parts.current
    const t = clock.getElapsedTime()

    if (current.leftDial) current.leftDial.rotation.z = Math.sin(t * 0.9) * 0.65
    if (current.rightDial) current.rightDial.rotation.z = Math.cos(t * 1.15) * 0.55
    if (current.leftReel) current.leftReel.rotation.z = -t * 1.35
    if (current.rightReel) current.rightReel.rotation.z = -t * 1.35

    if (current.brain) {
      const pulse = 1 + Math.sin(t * 2.6) * 0.04
      current.brain.scale.set(pulse, pulse * 0.98, pulse)
    }
    const glow = 0.14 + (Math.sin(t * 2.6) * 0.5 + 0.5) * 0.24
    current.brainMaterials.forEach((material) => {
      material.emissiveIntensity = glow
    })

    if (current.punchMaterial?.map) {
      current.punchMaterial.map.offset.y = (t * 0.22) % 1
    }

    if (current.arc) {
      const flicker = 0.72 + Math.abs(Math.sin(t * 18)) * 0.28
      current.arc.scale.setScalar(flicker)
    }
    if (arcLight.current) {
      arcLight.current.intensity = 1.4 + Math.abs(Math.sin(t * 16)) * 1.4
    }

    if (current.bug) current.bug.rotation.z = Math.sin(t * 14) * 0.12
    if (current.bugWings[0]) current.bugWings[0].rotation.z = 0.35 + Math.sin(t * 32) * 0.28
    if (current.bugWings[1]) current.bugWings[1].rotation.z = -0.35 - Math.sin(t * 32) * 0.28

    if (current.cyan) {
      current.cyan.position.y = current.cyanBaseY + Math.abs(Math.sin(t * 2)) * 0.045
      current.cyan.rotation.z = Math.sin(t * 1.3) * 0.025
      const lookX = Math.sin(t * 0.9) * 0.28
      const lookY = Math.sin(t * 0.9) > 0 ? 0.18 : -0.16
      current.cyanPupils.forEach((pivot) => {
        pivot.rotation.y = lookX
        pivot.rotation.x = -lookY
      })
    }

    if (current.purple) {
      current.purple.position.y = current.purpleBaseY + Math.abs(Math.sin(t * 1.7 + 1)) * 0.03
      current.purple.rotation.x = 0.06 + Math.sin(t * 1.4) * 0.04
      if (current.purpleRightArm) current.purpleRightArm.rotation.z = Math.sin(t * 1.4) * 0.12
      current.purplePupils.forEach((pivot) => {
        pivot.rotation.y = 0.22 + Math.sin(t * 1.4) * 0.08
        pivot.rotation.x = 0.08
      })
    }

    if (current.pink) {
      current.pink.position.y = current.pinkBaseY + Math.abs(Math.sin(t * 2.3 + 0.5)) * 0.04
      if (current.pinkLeftArm) {
        current.pinkLeftArm.rotation.x = current.pinkLeftArmBaseX + Math.sin(t * 2.3) * 0.12
      }
      current.pinkPupils.forEach((pivot) => {
        pivot.rotation.y = -0.22
        pivot.rotation.x = -0.12 + Math.sin(t * 1.8) * 0.06
      })
    }
  })

  return (
    <>
      <primitive object={sceneParts.root} />
      <pointLight
        ref={arcLight}
        position={[0, 5.15, 0.1]}
        color="#ffe799"
        intensity={2.2}
        distance={7.5}
        decay={1.8}
      />
    </>
  )
}

function SceneRig({ autoOrbit }: { autoOrbit: boolean }) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const size = useThree((state) => state.size)
  const scene = useThree((state) => state.scene)
  const invalidate = useThree((state) => state.invalidate)
  const fittedKey = useRef('')
  const [distance, setDistance] = useState(() => fittedDistanceFor(1))
  const [target, setTarget] = useState<[number, number, number]>(FULL_SCENE_TARGET)

  useFrame(() => {
    const root = scene.getObjectByName(DIORAMA_ROOT)
    const key = `${size.width}x${size.height}:${root?.uuid ?? 'pending'}`
    if (fittedKey.current === key) return

    const view = fittedViewFor(root, camera, size.width, size.height)
    fittedKey.current = key
    camera.position.copy(view.position)
    camera.lookAt(view.target)
    camera.updateProjectionMatrix()
    setDistance(view.distance)
    setTarget([view.target.x, view.target.y, view.target.z])
    invalidate()
  })

  useEffect(() => {
    invalidate()
  }, [invalidate, size.height, size.width])

  return (
    <OrbitControls
      makeDefault
      autoRotate={autoOrbit}
      autoRotateSpeed={1.1}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.06}
      minDistance={distance}
      maxDistance={distance}
      maxPolarAngle={Math.PI * 0.495}
      target={target}
    />
  )
}

export default function GopherScene({ orbiting }: { orbiting: boolean }) {
  return (
    <Canvas
      camera={{ position: FULL_SCENE_POSITION, fov: CAMERA_FOV, near: 0.1, far: 100 }}
      frameloop="always"
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.06
        gl.shadowMap.type = PCFSoftShadowMap
      }}
    >
      <hemisphereLight args={['#fefcf5', '#9aa596', 1.15]} position={[0, 14, 0]} />
      <directionalLight
        castShadow
        position={[6.5, 11.5, 8.5]}
        intensity={1.45}
        color="#fff5e4"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={2}
        shadow-camera-far={28}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0005}
        shadow-radius={3.5}
      />
      <directionalLight position={[-8, 4.5, 5]} intensity={0.55} color="#d9ebf0" />
      <directionalLight position={[0, 6, -8]} intensity={0.65} color="#fff1d6" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <shadowMaterial transparent opacity={0.16} />
      </mesh>
      <Suspense fallback={null}>
        <MainframeModel />
      </Suspense>
      <SceneRig autoOrbit={orbiting} />
    </Canvas>
  )
}

useGLTF.preload(MODEL_URL)
