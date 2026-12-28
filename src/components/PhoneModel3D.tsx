import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Group, PerspectiveCamera, Scene, WebGLRenderTarget, WebGLRenderer } from 'three'

export interface PhonePose {
  rotationX: number
  rotationY: number
  rotationZ: number
  x: number
  y: number
  scale: number
  cameraX: number
  cameraY: number
  cameraZ: number
  targetY: number
}

type ThreeModule = typeof import('three')

export function PhoneModel3D({ poseRef, fallbackSrc, alt }: {
  poseRef: RefObject<PhonePose>
  fallbackSrc: string
  alt: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return

    let cancelled = false
    let started = false
    let visible = false
    let frame = 0
    let renderer: WebGLRenderer | undefined
    let scene: Scene | undefined
    let camera: PerspectiveCamera | undefined
    let phone: Group | undefined
    let environmentTarget: WebGLRenderTarget | undefined
    let three: ThreeModule | undefined
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const resize = () => {
      if (!renderer || !camera) return
      const { width, height } = host.getBoundingClientRect()
      if (width <= 0 || height <= 0) return
      const mobile = window.matchMedia('(max-width: 760px)').matches
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.65))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.fov = mobile ? 39 : 30
      camera.updateProjectionMatrix()
      renderOnce()
    }

    const renderOnce = () => {
      if (!renderer || !scene || !camera || !phone || cancelled) return
      const pose = poseRef.current
      const now = performance.now()
      phone.position.set(pose.x, pose.y + (reduceMotion ? 0 : Math.sin(now * 0.00075) * 0.008), 0)
      phone.scale.setScalar(pose.scale)
      phone.quaternion.setFromEuler(new three!.Euler(pose.rotationX, pose.rotationY, pose.rotationZ, 'YXZ'))
      camera.position.set(pose.cameraX, pose.cameraY, pose.cameraZ)
      camera.lookAt(0, pose.targetY, 0)
      renderer.render(scene, camera)
    }

    const tick = () => {
      frame = 0
      if (cancelled || !visible || document.hidden) return
      renderOnce()
      if (!reduceMotion) frame = requestAnimationFrame(tick)
    }

    const wake = () => {
      if (reduceMotion) {
        renderOnce()
        return
      }
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    const start = async () => {
      if (started || cancelled) return
      started = true
      try {
        const [threeModule, environmentModule] = await Promise.all([
          import('three'),
          import('three/addons/environments/RoomEnvironment.js'),
        ])
        if (cancelled) return
        three = threeModule

        renderer = new three.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          depth: true,
          stencil: false,
          powerPreference: 'low-power',
          preserveDrawingBuffer: false,
        })
        renderer.outputColorSpace = three.SRGBColorSpace
        renderer.toneMapping = three.ACESFilmicToneMapping
        renderer.toneMappingExposure = 0.98
        renderer.setClearColor(0x000000, 0)

        scene = new three.Scene()
        camera = new three.PerspectiveCamera(30, 1, 0.1, 30)
        const studio = new environmentModule.RoomEnvironment()
        const pmrem = new three.PMREMGenerator(renderer)
        environmentTarget = pmrem.fromScene(studio, 0.045)
        scene.environment = environmentTarget.texture
        scene.environmentIntensity = 0.72
        studio.dispose()
        pmrem.dispose()

        scene.add(new three.HemisphereLight(0xe7ebf3, 0x15110d, 0.8))
        const key = new three.DirectionalLight(0xffe8c8, 2.15)
        key.position.set(-2.8, 3.2, 4.5)
        scene.add(key)
        const rim = new three.DirectionalLight(0xb7c5dd, 1.8)
        rim.position.set(2.5, 1.1, -3.2)
        scene.add(rim)
        const warmStrip = new three.PointLight(0xd0aa70, 1.55, 8, 2)
        warmStrip.position.set(-2.8, 1.45, 2.2)
        scene.add(warmStrip)
        const coolStrip = new three.PointLight(0x8caccb, 2, 8, 2)
        coolStrip.position.set(2.6, 1.5, -2.4)
        scene.add(coolStrip)

        phone = createPhone(three)
        scene.add(phone)
        scene.add(createContactShadow(three))
        resize()
        setReady(true)
        wake()
      } catch {
        if (!cancelled) setReady(false)
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible) {
        void start()
        wake()
      } else if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }, { rootMargin: '220px 0px' })
    observer.observe(host)

    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      } else if (!document.hidden && visible) wake()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)

    return () => {
      cancelled = true
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (scene && three) {
        const geometries = new Set<import('three').BufferGeometry>()
        const materials = new Set<import('three').Material>()
        const textures = new Set<import('three').Texture>()
        scene.traverse((object) => {
          if (!(object instanceof three!.Mesh)) return
          geometries.add(object.geometry)
          const list = Array.isArray(object.material) ? object.material : [object.material]
          list.forEach((material) => {
            materials.add(material)
            Object.values(material).forEach((value) => {
              if (value instanceof three!.Texture) textures.add(value)
            })
          })
        })
        geometries.forEach((geometry) => geometry.dispose())
        textures.forEach((texture) => texture.dispose())
        materials.forEach((material) => material.dispose())
      }
      environmentTarget?.dispose()
      renderer?.dispose()
    }
  }, [poseRef])

  return <div ref={hostRef} className={`signature-model${ready ? ' is-ready' : ''}`}>
    <img className="signature-model-fallback" src={fallbackSrc} alt={alt} loading="lazy" decoding="async" />
    <canvas ref={canvasRef} className="signature-model-canvas" aria-hidden="true" />
  </div>
}

function createPhone(THREE: ThreeModule) {
  const phone = new THREE.Group()
  const depth = 0.118

  const frame = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#666560'), metalness: 0.82, roughness: 0.25,
    clearcoat: 0.75, clearcoatRoughness: 0.18, envMapIntensity: 0.82,
  })
  const backGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#151616'), metalness: 0.38, roughness: 0.32,
    clearcoat: 0.78, clearcoatRoughness: 0.16, envMapIntensity: 0.72, side: THREE.DoubleSide,
  })
  const screenTexture = createScreenTexture(THREE)
  const screen = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#969ba5'), map: screenTexture, metalness: 0.08, roughness: 0.19,
    clearcoat: 0.72, clearcoatRoughness: 0.1, envMapIntensity: 0.46,
  })
  const blackGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#05070a'), metalness: 0.18, roughness: 0.13,
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1, side: THREE.DoubleSide,
  })
  const cameraGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#15202a'), metalness: 0.58, roughness: 0.12,
    clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 1.45, side: THREE.DoubleSide,
  })
  const titaniumEdge = new THREE.MeshStandardMaterial({ color: '#9e8965', metalness: 0.88, roughness: 0.26 })

  const bodyGeometry = extrudedRoundedRect(THREE, 1, 2.095, 0.15, depth, 0.016)
  const body = new THREE.Mesh(bodyGeometry, frame)
  body.castShadow = true
  phone.add(body)

  const frontZ = depth / 2 + 0.024
  const backZ = -depth / 2 - 0.024
  const front = new THREE.Mesh(roundedRectGeometry(THREE, 0.953, 2.047, 0.126), screen)
  front.position.z = frontZ
  phone.add(front)
  const rear = new THREE.Mesh(roundedRectGeometry(THREE, 0.953, 2.047, 0.126), backGlass)
  rear.position.z = backZ
  phone.add(rear)

  const island = new THREE.Mesh(roundedRectGeometry(THREE, 0.24, 0.057, 0.028), blackGlass)
  island.position.set(0, 0.91, frontZ + 0.004)
  phone.add(island)
  const selfieRing = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.002, 8, 24), titaniumEdge)
  selfieRing.position.set(0.065, 0.91, frontZ + 0.006)
  phone.add(selfieRing)
  const selfieLens = new THREE.Mesh(new THREE.CircleGeometry(0.009, 24), cameraGlass)
  selfieLens.position.set(0.065, 0.91, frontZ + 0.007)
  phone.add(selfieLens)

  const cameraPlate = new THREE.Mesh(
    extrudedRoundedRect(THREE, 0.45, 0.54, 0.115, 0.025, 0.006),
    new THREE.MeshPhysicalMaterial({ color: '#282723', metalness: 0.62, roughness: 0.28, clearcoat: 0.68, clearcoatRoughness: 0.17, side: THREE.DoubleSide }),
  )
  cameraPlate.position.set(0.25, 0.77, -depth / 2 - 0.034)
  phone.add(cameraPlate)

  const lensPositions: [number, number][] = [[0.145, 0.91], [0.345, 0.91], [0.145, 0.70]]
  lensPositions.forEach(([x, y], index) => {
    const outer = new THREE.Mesh(new THREE.TorusGeometry(index === 0 ? 0.078 : 0.073, 0.008, 10, 36), frame)
    outer.rotation.y = Math.PI
    outer.position.set(x, y, -depth / 2 - 0.047)
    phone.add(outer)
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0025, 8, 32), titaniumEdge)
    innerRing.rotation.y = Math.PI
    innerRing.position.set(x, y, -depth / 2 - 0.049)
    phone.add(innerRing)
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.059, 36), cameraGlass)
    lens.position.set(x, y, -depth / 2 - 0.048)
    phone.add(lens)
    const reflection = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 12, 8),
      new THREE.MeshStandardMaterial({ color: index === 1 ? '#52616b' : '#26343d', metalness: 0.55, roughness: 0.18, emissive: '#090d12' }),
    )
    reflection.position.set(x - 0.018, y + 0.017, -depth / 2 - 0.057)
    phone.add(reflection)
  })
  const flash = new THREE.Mesh(new THREE.CircleGeometry(0.027, 24), new THREE.MeshBasicMaterial({ color: '#c9b991' }))
  flash.position.set(0.345, 0.69, -depth / 2 - 0.047)
  phone.add(flash)
  const lidar = new THREE.Mesh(new THREE.CircleGeometry(0.018, 24), blackGlass)
  lidar.position.set(0.345, 0.61, -depth / 2 - 0.047)
  phone.add(lidar)

  const buttonMaterial = new THREE.MeshStandardMaterial({ color: '#9c9991', metalness: 0.88, roughness: 0.23 })
  const addButton = (x: number, y: number, height: number) => {
    const button = new THREE.Mesh(new THREE.BoxGeometry(0.026, height, 0.036), buttonMaterial)
    button.position.set(x, y, 0)
    button.castShadow = true
    phone.add(button)
  }
  addButton(-0.505, 0.67, 0.07)
  addButton(-0.506, 0.39, 0.13)
  addButton(-0.506, 0.19, 0.13)
  addButton(0.505, 0.51, 0.22)
  addButton(0.505, 0.11, 0.13)

  const antennaMaterial = new THREE.MeshStandardMaterial({ color: '#514e48', metalness: 0.5, roughness: 0.42 })
  for (const side of [-1, 1]) {
    for (const y of [-0.73, 0.73]) {
      const antenna = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.026, depth * 0.78), antennaMaterial)
      antenna.position.set(side * 0.499, y, 0)
      phone.add(antenna)
    }
  }
  return phone
}

function roundedRectShape(THREE: ThreeModule, width: number, height: number, radius: number) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  const r = Math.min(radius, width / 2, height / 2)
  shape.moveTo(x + r, y)
  shape.lineTo(x + width - r, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + r)
  shape.lineTo(x + width, y + height - r)
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  shape.lineTo(x + r, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  return shape
}

function roundedRectGeometry(THREE: ThreeModule, width: number, height: number, radius: number) {
  return new THREE.ShapeGeometry(roundedRectShape(THREE, width, height, radius), 12)
}

function extrudedRoundedRect(THREE: ThreeModule, width: number, height: number, radius: number, depth: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(roundedRectShape(THREE, width, height, radius), {
    depth,
    steps: 1,
    curveSegments: 10,
    bevelEnabled: bevel > 0,
    bevelSegments: 5,
    bevelThickness: bevel,
    bevelSize: bevel,
  })
  geometry.translate(0, 0, -depth / 2)
  return geometry
}

function createScreenTexture(THREE: ThreeModule) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const context = canvas.getContext('2d')
  if (!context) return null
  const base = context.createLinearGradient(0, 0, 512, 1024)
  base.addColorStop(0, '#101720')
  base.addColorStop(0.46, '#111113')
  base.addColorStop(1, '#080a0d')
  context.fillStyle = base
  context.fillRect(0, 0, canvas.width, canvas.height)

  const warm = context.createRadialGradient(405, 230, 5, 340, 280, 390)
  warm.addColorStop(0, 'rgba(204,166,105,.34)')
  warm.addColorStop(0.4, 'rgba(156,119,72,.13)')
  warm.addColorStop(1, 'rgba(10,11,14,0)')
  context.fillStyle = warm
  context.fillRect(0, 0, canvas.width, canvas.height)

  const blue = context.createRadialGradient(90, 720, 10, 120, 720, 430)
  blue.addColorStop(0, 'rgba(87,112,137,.18)')
  blue.addColorStop(1, 'rgba(8,10,13,0)')
  context.fillStyle = blue
  context.fillRect(0, 0, canvas.width, canvas.height)

  context.save()
  context.globalAlpha = 0.17
  const ribbon = context.createLinearGradient(110, 150, 440, 780)
  ribbon.addColorStop(0, 'rgba(232,219,192,.02)')
  ribbon.addColorStop(0.45, 'rgba(232,219,192,.32)')
  ribbon.addColorStop(1, 'rgba(232,219,192,.01)')
  context.fillStyle = ribbon
  context.beginPath()
  context.moveTo(-80, 650)
  context.bezierCurveTo(120, 500, 70, 270, 590, 190)
  context.lineTo(590, 265)
  context.bezierCurveTo(155, 340, 235, 600, -80, 730)
  context.closePath()
  context.fill()
  context.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function createContactShadow(THREE: ThreeModule) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const context = canvas.getContext('2d')
  const texture = context ? new THREE.CanvasTexture(canvas) : null
  if (context) {
    const gradient = context.createRadialGradient(128, 64, 4, 128, 64, 62)
    gradient.addColorStop(0, 'rgba(0,0,0,.62)')
    gradient.addColorStop(0.55, 'rgba(0,0,0,.25)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, canvas.width, canvas.height)
    texture!.needsUpdate = true
  }
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.72, depthWrite: false })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.6), material)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, -1.11, 0.02)
  return shadow
}
