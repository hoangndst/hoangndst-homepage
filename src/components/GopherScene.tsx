'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Group,
  Material,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PCFSoftShadowMap,
  PointLight,
  SRGBColorSpace,
} from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

const MODEL_URL = '/static/images/gopher-mainframe.glb'
const CAMERA_FOV = 38
// Viewer full-scene camera. Pull back on narrow stages so the reels, dome, and gophers stay in frame.
const FULL_SCENE_POSITION: [number, number, number] = [0, 3.1, 11.4]
const FULL_SCENE_TARGET: [number, number, number] = [0, 1.85, 0]
const REFERENCE_ASPECT = 1.45

const cameraPositionFor = (aspect: number): [number, number, number] => {
  const scale = aspect < REFERENCE_ASPECT ? REFERENCE_ASPECT / Math.max(aspect, 0.4) : 1
  return [FULL_SCENE_POSITION[0], FULL_SCENE_POSITION[1], FULL_SCENE_POSITION[2] * scale]
}

const fittedDistanceFor = (aspect: number) => {
  const [x, y, z] = cameraPositionFor(aspect)
  return Math.hypot(x - FULL_SCENE_TARGET[0], y - FULL_SCENE_TARGET[1], z - FULL_SCENE_TARGET[2])
}

const CLOSEST_DISTANCE = 4

const createFloorVignette = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) return null
  const gradient = context.createRadialGradient(256, 256, 40, 256, 256, 250)
  gradient.addColorStop(0, 'rgba(222, 228, 214, 0.55)')
  gradient.addColorStop(0.55, 'rgba(182, 191, 177, 0.25)')
  gradient.addColorStop(1, 'rgba(148, 158, 144, 0.0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 512, 512)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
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

function MainframeModel({ animate }: { animate: boolean }) {
  const gltf = useGLTF(MODEL_URL)
  const arcLight = useRef<PointLight>(null)

  const sceneParts = useMemo<SceneParts>(() => {
    const root = cloneScene(gltf.scene)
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
    if (!animate) return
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

function FullSceneCamera() {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const gl = useThree((state) => state.gl)
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null
  const fittedDistance = useRef(fittedDistanceFor(1))

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const position = cameraPositionFor(aspect)
    fittedDistance.current = fittedDistanceFor(aspect)
    camera.position.set(...position)
    camera.lookAt(...FULL_SCENE_TARGET)
    camera.updateProjectionMatrix()
    if (controls) {
      controls.target.set(...FULL_SCENE_TARGET)
      controls.update()
    }
  }, [camera, controls, size.height, size.width])

  useEffect(() => {
    const element = gl.domElement

    const onWheel = (event: WheelEvent) => {
      if (!controls) return
      const distance = camera.position.distanceTo(controls.target)
      const zoomingOut = event.deltaY > 0
      // At the fitted view, a zoom-out wheel belongs to the page so scrolling stays natural.
      if (zoomingOut && distance >= fittedDistance.current - 0.08) {
        event.stopImmediatePropagation()
      }
    }

    element.addEventListener('wheel', onWheel, { capture: true, passive: true })
    return () => element.removeEventListener('wheel', onWheel, { capture: true })
  }, [camera, controls, gl])

  return null
}

function SceneControls({ autoOrbit }: { autoOrbit: boolean }) {
  const size = useThree((state) => state.size)
  const aspect = size.width / Math.max(size.height, 1)

  return (
    <OrbitControls
      makeDefault
      autoRotate={autoOrbit}
      autoRotateSpeed={1.1}
      enablePan={false}
      enableZoom
      enableDamping
      dampingFactor={0.06}
      minDistance={CLOSEST_DISTANCE}
      maxDistance={fittedDistanceFor(aspect)}
      maxPolarAngle={Math.PI * 0.495}
      target={FULL_SCENE_TARGET}
    />
  )
}

function FloorVignette() {
  const texture = useMemo(() => createFloorVignette(), [])

  useEffect(() => {
    return () => texture?.dispose()
  }, [texture])

  if (!texture) return null

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
      <planeGeometry args={[16, 12]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  )
}

export default function GopherScene({ autoOrbit }: { autoOrbit: boolean }) {
  const [animate, setAnimate] = useState(false)

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const updateMotionPreference = () => setAnimate(motionPreference.matches)

    updateMotionPreference()
    motionPreference.addEventListener('change', updateMotionPreference)
    return () => motionPreference.removeEventListener('change', updateMotionPreference)
  }, [])

  return (
    <Canvas
      camera={{ position: FULL_SCENE_POSITION, fov: CAMERA_FOV, near: 0.1, far: 100 }}
      frameloop={animate || autoOrbit ? 'always' : 'demand'}
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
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
      <FloorVignette />
      <Suspense fallback={null}>
        <MainframeModel animate={animate} />
      </Suspense>
      <FullSceneCamera />
      <SceneControls autoOrbit={autoOrbit} />
    </Canvas>
  )
}

useGLTF.preload(MODEL_URL)
