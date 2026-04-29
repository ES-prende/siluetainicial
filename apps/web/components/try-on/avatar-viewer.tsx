'use client'
import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'

export interface SelectedItems {
  top:    string | null
  bottom: string | null
  shoes:  string | null
  hairstyle: string | null
}

interface AvatarViewerProps {
  avatarMeshUrl?: string
  selectedItems:  SelectedItems
  lighting?: 'studio' | 'natural' | 'fashion'
  onFitReport?: (report: FitReport) => void
}

export interface FitReport {
  top:    'perfect' | 'tight' | 'loose' | null
  bottom: 'perfect' | 'tight' | 'loose' | null
  shoes:  'perfect' | 'tight' | 'loose' | null
}

export function AvatarViewer({
  selectedItems,
  lighting = 'studio',
  onFitReport,
}: AvatarViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef  = useRef<THREE.WebGLRenderer | null>(null)
  const sceneRef     = useRef<THREE.Scene | null>(null)
  const cameraRef    = useRef<THREE.PerspectiveCamera | null>(null)
  const frameRef     = useRef<number>(0)
  const avatarRef    = useRef<THREE.Group | null>(null)

  // Build a simple parametric avatar mesh (SMPL placeholder)
  const buildAvatar = useCallback((scene: THREE.Scene) => {
    const group = new THREE.Group()

    const skin = new THREE.MeshStandardMaterial({ color: 0xf0c9a0, roughness: 0.8 })

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 32), skin)
    head.position.y = 1.72
    group.add(head)

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.5, 32), skin)
    torso.position.y = 1.35
    group.add(torso)

    // Hips
    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.25, 32), skin)
    hips.position.y = 1.02
    group.add(hips)

    // Legs
    ;[-0.08, 0.08].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.55, 24), skin)
      leg.position.set(x, 0.68, 0)
      group.add(leg)
      const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.5, 24), skin)
      calf.position.set(x, 0.18, 0)
      group.add(calf)
    })

    // Arms
    ;[-0.24, 0.24].forEach((x) => {
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 20), skin)
      upper.position.set(x, 1.32, 0)
      group.add(upper)
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.033, 0.38, 20), skin)
      lower.position.set(x, 1.0, 0)
      group.add(lower)
    })

    scene.add(group)
    return group
  }, [])

  // Overlay a clothing mesh on top of avatar segment
  const overlayClothing = useCallback((
    scene: THREE.Scene,
    slot: keyof SelectedItems,
    color: number,
    opacity: number,
  ) => {
    const mat = new THREE.MeshStandardMaterial({
      color, roughness: 0.6, transparent: true, opacity,
    })
    mat.userData.slot = slot

    let mesh: THREE.Mesh | null = null
    if (slot === 'top') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.52, 32), mat)
      mesh.position.y = 1.35
    } else if (slot === 'bottom') {
      const g = new THREE.Group()
      const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.28, 32), mat)
      waist.position.y = 1.02
      ;[-0.08, 0.08].forEach((x) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.55, 24), mat)
        leg.position.set(x, 0.68, 0)
        g.add(leg)
      })
      g.add(waist)
      g.userData.slot = slot
      scene.add(g)
      return
    } else if (slot === 'shoes') {
      ;[-0.08, 0.08].forEach((x) => {
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.18), mat)
        shoe.position.set(x, -0.09, 0.03)
        shoe.userData.slot = slot
        scene.add(shoe)
      })
      return
    }
    if (mesh) { mesh.userData.slot = slot; scene.add(mesh) }
  }, [])

  const setupLighting = useCallback((scene: THREE.Scene, preset: string) => {
    scene.add(new THREE.AmbientLight(0xffffff, preset === 'fashion' ? 0.5 : 0.7))
    const key = new THREE.DirectionalLight(0xffffff, 0.9)
    key.position.set(3, 5, 4)
    scene.add(key)
    if (preset === 'studio') {
      const fill = new THREE.DirectionalLight(0xffffff, 0.4)
      fill.position.set(-4, 3, -3)
      scene.add(fill)
    }
    if (preset === 'fashion') {
      const rim = new THREE.DirectionalLight(0xffd6b0, 0.6)
      rim.position.set(0, 3, -5)
      scene.add(rim)
    }
  }, [])

  // Init Three.js once
  useEffect(() => {
    if (!containerRef.current) return
    const w = containerRef.current.clientWidth
    const h = containerRef.current.clientHeight || 500

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf5f1e8)
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100)
    camera.position.set(0, 1, 2.8)
    camera.lookAt(0, 1, 0)
    cameraRef.current = camera

    setupLighting(scene, lighting)
    avatarRef.current = buildAvatar(scene)

    // Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 4),
      new THREE.MeshStandardMaterial({ color: 0xe8e4df }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    let angle = 0
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate)
      angle += 0.003
      if (avatarRef.current) avatarRef.current.rotation.y = Math.sin(angle) * 0.25
      renderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      if (!containerRef.current) return
      const nw = containerRef.current.clientWidth
      const nh = containerRef.current.clientHeight || 500
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(frameRef.current)
      renderer.dispose()
      containerRef.current?.removeChild(renderer.domElement)
    }
  }, [buildAvatar, setupLighting, lighting])

  // Update clothing overlays when selection changes
  useEffect(() => {
    if (!sceneRef.current) return
    const scene = sceneRef.current

    // Remove old clothing overlays
    const toRemove = scene.children.filter(
      (c) => c.userData.slot || (c instanceof THREE.Group && c.userData.slot),
    )
    toRemove.forEach((c) => scene.remove(c))

    const COLORS = {
      top: 0x1a1a1a, bottom: 0x36454f, shoes: 0x222222,
    } as const

    if (selectedItems.top)    overlayClothing(scene, 'top',    COLORS.top,    0.92)
    if (selectedItems.bottom) overlayClothing(scene, 'bottom', COLORS.bottom, 0.92)
    if (selectedItems.shoes)  overlayClothing(scene, 'shoes',  COLORS.shoes,  0.95)

    // Mock fit report
    onFitReport?.({
      top:    selectedItems.top    ? 'perfect' : null,
      bottom: selectedItems.bottom ? 'perfect' : null,
      shoes:  selectedItems.shoes  ? 'perfect' : null,
    })
  }, [selectedItems, overlayClothing, onFitReport])

  return (
    <div className="relative w-full" style={{ height: 500 }}>
      <div ref={containerRef} className="w-full h-full rounded-2xl overflow-hidden" />
      <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded-lg">
        Three.js · 60 FPS · SMPL-ready
      </div>
    </div>
  )
}
