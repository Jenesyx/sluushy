import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, useReducedMotion } from 'framer-motion'
import { flavors } from './flavors'
import type { createTin } from './tinRenderer'

gsap.registerPlugin(ScrollTrigger)

export default function Tin({ index, direction }: { index: number; direction: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const reduced = useReducedMotion()
  const change = useRef<(index: number, direction: number) => void>(() => {})

  useLayoutEffect(() => {
    const canvas = ref.current!
    const hero = canvas.closest<HTMLElement>('.hero')!
    const wrap = hero.parentElement!
    const pose = { dx: 0, dy: 0, spin: 0, progress: 0 }
    let disposed = false
    let requested = 0
    let initialized = false
    let wholeSpin = true
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
    let tin: ReturnType<typeof createTin> | undefined
    let resize: ResizeObserver | undefined
    let frame = 0
    function draw() {
      if (initialized && !frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          tin?.render(pose.dx, pose.dy, pose.spin, pose.progress, wholeSpin)
        })
      }
    }

    const media = gsap.matchMedia(hero)
    if (!reduced)
      media.add(
        {
          mobile: '(max-width: 900px), (max-aspect-ratio: 1/1)',
          desktop: '(min-width: 901px) and (min-aspect-ratio: 1/1)',
        },
        (mediaContext) => {
          const mobile = mediaContext.conditions?.mobile
          const end = () => wrap.offsetHeight - hero.offsetHeight
          // One playhead drives the 3D assembly and the surrounding artwork.
          const sequence = gsap.timeline({
            defaults: { duration: 1, ease: 'sine.inOut' },
            scrollTrigger: {
              trigger: wrap,
              start: 'top top',
              end: () => '+=' + end(),
              scrub: 0.38,
              invalidateOnRefresh: true,
            },
          })
          sequence
            .to(pose, { progress: 1, ease: 'none', onUpdate: draw }, 0)
            .to('.splash', { yPercent: mobile ? -6 : 3, rotation: mobile ? 8 : 4, scale: 1.04 }, 0)
            .to(
              '.pellet',
              {
                scale: 0.65,
                autoAlpha: 0,
                yPercent: (i) => (i % 2 ? -125 : 118),
                rotation: (i) => (i % 2 ? -60 : 55),
                duration: 0.36,
              },
              0,
            )
            .to(
              '.rear',
              {
                xPercent: mobile ? -15 : 1,
                yPercent: mobile ? -5 : -9,
                scale: mobile ? 0.72 : 0.86,
                rotation: -17,
              },
              0,
            )
            .to(
              '.front',
              {
                xPercent: mobile ? 18 : 15,
                yPercent: mobile ? 19 : 18,
                scale: 0.6,
                rotation: 23,
                autoAlpha: 0,
                duration: 0.42,
              },
              0,
            )
            .to(
              '.stamp',
              { xPercent: mobile ? -5 : 6, yPercent: mobile ? -15 : 15, rotation: -19, scale: 0.88 },
              0,
            )
            .to('.scroll', { autoAlpha: 0, y: 8, duration: 0.2 }, 0)
          if (!context) {
            sequence
              .to(
                '.fallback-cap',
                { xPercent: 16, yPercent: 13, rotate: 22, scale: 0.76, duration: 0.48 },
                0.06,
              )
              .to(
                '.fallback-gum',
                {
                  xPercent: (i) =>
                    (mobile ? [-460, -320, -155, 70, -480, -370] : [-870, -638, -550, -390, -295, -370])[
                      i
                    ],
                  yPercent: (i) =>
                    (mobile ? [-240, -405, -500, -475, 60, 260] : [-124, -5, -308, 135, -260, -90])[i],
                  rotation: (i) => -50 + i * 44,
                  stagger: 0.046,
                  duration: 0.43,
                },
                0.29,
              )
          }
        },
      )
    const fallback = () => setReady(false)
    const pointer = (e: PointerEvent) => {
      if (reduced || e.pointerType !== 'mouse') return
      const rect = hero.getBoundingClientRect()
      const reset = e.type === 'pointerleave'
      gsap.to(pose, {
        dx: reset ? 0 : (e.clientX / rect.width - 0.5) * 0.32,
        dy: reset ? 0 : ((e.clientY - rect.top) / rect.height - 0.5) * 0.3,
        duration: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: draw,
      })
    }
    change.current = (choice) => {
      requested = choice
    }
    if (context) {
      canvas.addEventListener('webglcontextlost', fallback)
      import('./tinRenderer')
        .then(({ createTin }) => {
          if (disposed) return
          const model = createTin(canvas, context)
          tin = model
          resize = new ResizeObserver(() => {
            model.resize()
            draw()
          })
          resize.observe(canvas)
          model.resize()
          hero.addEventListener('pointermove', pointer)
          hero.addEventListener('pointerleave', pointer)
          let generation = 0
          change.current = async (choice, dir) => {
            const current = ++generation
            const map = await model.load(choice).catch(() => null)
            if (disposed || generation !== current) return
            if (!map) {
              fallback()
              return
            }
            if (!initialized || reduced) {
              model.apply(choice, map)
              initialized = true
              model.render(0, 0, 0, pose.progress, true)
            } else {
              // The lid can spin independently over an already open tin.
              gsap.killTweensOf(pose, 'spin')
              const turn = 2 * Math.PI
              if (pose.spin === 0) wholeSpin = pose.progress < 0.065
              const start = pose.spin
              const target = turn * (Math.round(start / turn) + dir)
              let swapped = false
              gsap.to(pose, {
                spin: target,
                duration: 1.06,
                ease: 'power2.inOut',
                onUpdate: () => {
                  if (!swapped && Math.abs(pose.spin - target) < Math.PI) {
                    model.apply(choice, map)
                    swapped = true
                  }
                  draw()
                },
                onComplete: () => {
                  pose.spin = 0
                  draw()
                },
              })
            }
            setReady(true)
          }
          change.current(requested, 1)
        })
        .catch(fallback)
    }
    return () => {
      disposed = true
      media.revert()
      gsap.killTweensOf(pose)
      cancelAnimationFrame(frame)
      resize?.disconnect()
      hero.removeEventListener('pointermove', pointer)
      hero.removeEventListener('pointerleave', pointer)
      canvas.removeEventListener('webglcontextlost', fallback)
      tin?.dispose()
    }
  }, [reduced])
  useLayoutEffect(() => {
    change.current(index, direction)
  }, [index, direction, reduced])
  return (
    <div className="product">
      <canvas ref={ref} style={{ visibility: ready ? 'visible' : 'hidden' }} />
      {!ready && (
        <div className="fallback-model">
          <div className="fallback-base">
            {Array.from({ length: 20 }, (_, i) => (
              <img
                key={i}

                alt=""
                src={'/art/gum' + (i % 6) + '.webp'}
                style={{
                  left: (i % 4) * 21 + 5 + '%',
                  top: Math.floor(i / 4) * 18 + 4 + '%',
                  rotate: Math.cos(i * 5) * 32 + 'deg',
                }}
              />
            ))}
          </div>
          {Array.from({ length: 6 }, (_, i) => (
            <img className="fallback-gum" key={i} alt="" src={'/art/gum' + i + '.webp'} />
          ))}
          <div className="fallback-cap">
            <motion.div
              key={index}
              className="tin-fallback"
              initial={reduced ? false : { rotateY: direction * 130, scale: 0.82 }}
              animate={{ rotateY: -23, rotateX: 17, rotateZ: -6, scale: 1 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={flavors[index].tin} alt="" />
            </motion.div>
          </div>
        </div>
      )}
    </div>
  )
}
