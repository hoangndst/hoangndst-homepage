'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import {
  ACESFilmicToneMapping,
  Group,
  Material,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PointLight,
} from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

const MODEL_URL = '/static/images/gopher-mainframe.glb'
const CAMERA_FOV = 38
// Bounds of gopher-mainframe.glb, padded so the full clay scene stays in frame while orbiting.
const SCENE_CENTER: [number, number, number] = [-0.27, 2.86, 1.02]
const SCENE_RADIUS = 5.55
const VIEW_DIRECTION: [number, number, number] = [0, 0.109, 0.994]

const fitDistance = (aspect: number) => {
  const verticalFov = (CAMERA_FOV * Math.PI) / 180
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect)
  const fitFov = Math.min(verticalFov, horizontalFov)
  return (SCENE_RADIUS / Math.sin(fitFov / 2)) * 1.08
}

const cameraPositionFor = (aspect: number): [number, number, number] => {
  const distance = fitDistance(aspect)
  return [
    SCENE_CENTER[0] + VIEW_DIRECTION[0] * distance,
    SCENE_CENTER[1] + VIEW_DIRECTION[1] * distance,
    SCENE_CENTER[2] + VIEW_DIRECTION[2] * distance,
  ]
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
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const position = cameraPositionFor(aspect)
    camera.position.set(...position)
    camera.lookAt(...SCENE_CENTER)
    camera.updateProjectionMatrix()
    if (controls) {
      controls.target.set(...SCENE_CENTER)
      controls.update()
    }
  }, [camera, controls, size.height, size.width])

  return null
}

export default function GopherScene() {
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
      camera={{ position: cameraPositionFor(1), fov: CAMERA_FOV, near: 0.1, far: 100 }}
      frameloop={animate ? 'always' : 'demand'}
      shadows
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.06
      }}
    >
      <hemisphereLight args={['#fefcf5', '#9aa596', 1.15]} />
      <directionalLight
        castShadow
        position={[6.5, 11.5, 8.5]}
        intensity={1.45}
        color="#fff5e4"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-8, 4.5, 5]} intensity={0.55} color="#d9ebf0" />
      <directionalLight position={[0, 6, -8]} intensity={0.65} color="#fff1d6" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <shadowMaterial transparent opacity={0.16} />
      </mesh>
      <Suspense fallback={null}>
        <MainframeModel animate={animate} />
      </Suspense>
      <FullSceneCamera />
      <OrbitControls
        makeDefault
        autoRotate={animate}
        autoRotateSpeed={0.9}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={8}
        maxDistance={32}
        maxPolarAngle={Math.PI * 0.495}
        target={SCENE_CENTER}
      />
    </Canvas>
  )
}

useGLTF.preload(MODEL_URL)
