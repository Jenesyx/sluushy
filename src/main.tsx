import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUp, Menu, Minus, Plus, ShoppingBag, X } from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource/anton/latin.css'
import '@fontsource/lobster/latin.css'
import './styles.css'
import { useBag, formatPrice } from './Bag'
import { flavors } from './flavors'
import Tin from './Tin'
import Story from './Story'

const ease = [0.18, 0.75, 0.22, 1] as const
const nav = ['Flavors', 'Our story', 'FAQ']

function Header({ open, count }: { open: () => void; count: number }) {
  const [menu, setMenu] = useState(false)
  const head = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!menu) return
    const dismiss = (e: Event) => {
      if (!head.current?.contains(e.target as Node)) setMenu(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false)
        head.current?.querySelector<HTMLButtonElement>('.menu-toggle')?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [menu])
  return (
    <header ref={head}>
      <a className="brand" href="#flavors" onClick={() => setMenu(false)}>
        Slushy<sup>®</sup>
      </a>
      <button
        className="menu-toggle"
        aria-label="Menu"
        aria-expanded={menu}
        aria-controls="navigation"
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X /> : <Menu />}
      </button>
      <nav id="navigation" className={menu ? 'open' : ''}>
        {['flavors', 'story', 'faq'].map((id, i) => (
          <a key={id} href={'#' + id} onClick={() => setMenu(false)}>
            {nav[i]}
            <svg aria-hidden="true" viewBox="0 0 64 7">
              <path
                d="M1 4Q5 0 9 4T17 4T25 4T33 4T41 4T49 4T57 4T65 4"
                stroke="currentColor"
                strokeWidth="2.2"
                fill="none"
              />
            </svg>
          </a>
        ))}
      </nav>
      <button
        className="bag"
        onClick={() => {
          setMenu(false)
          open()
        }}
      >
        <ShoppingBag size={19} />
        <span>My bag</span>
        <strong>{count}</strong>
      </button>
    </header>
  )
}

function Details({ index }: { index: number }) {
  const ref = useRef<HTMLDialogElement>(null)
  const f = flavors[index]
  return (
    <>
      <button className="more" onClick={() => ref.current?.showModal()}>
        <span>Ingredients &amp; nutrition</span> <Plus size={17} />
      </button>
      <dialog
        className="details"
        aria-labelledby="details-title"
        ref={ref}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close()
        }}
      >
        <div>
          <button aria-label="Close details" onClick={() => ref.current?.close()}>
            <X />
          </button>
          <img src={f.tin} alt="" width="90" height="90" />
          <h2 id="details-title">{f.name}</h2>
          <h3>Ingredients</h3>
          <p>
            Sweeteners (xylitol, sorbitol), gum base, natural {f.name.toLowerCase()} flavor,{' '}
            {index !== 3 ? 'citric acid, ' : ''}gum arabic, glycerol and carnauba wax.
          </p>
          <h3>Nutrition per piece (2 g)</h3>
          <dl>
            {[
              ['Energy', '4 kcal'],
              ['Carbohydrate', '1.6 g'],
              ['Sugars', '0 g'],
              ['Fat & protein', '0 g'],
            ].map(([label, val]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
          <small>Sample product information for a fictional gum brand.</small>
        </div>
      </dialog>
    </>
  )
}

function Stage({ index, direction }: { index: number; direction: number }) {
  const reduced = useReducedMotion()
  const f = flavors[index]
  return (
    <div className="stage" aria-hidden="true">
      <div className="splash">
        <img src="/art/splash.webp" alt="" />
      </div>
      <div className="fruit rear piece">
        <motion.img
          key={index}
          src={f.rear}
          alt=""
          initial={reduced ? false : { scale: 0.45, rotate: -40, x: 70 }}
          animate={{ scale: 1, rotate: 0, x: 0 }}
          transition={{ duration: 0.78, ease }}
        />
      </div>
      <Tin index={index} direction={direction} />
      <div className="fruit front piece">
        <motion.img
          key={index}
          src={f.front}
          alt=""
          initial={reduced ? false : { scale: 0.5, rotate: 25, x: -50 }}
          animate={{ scale: 1, rotate: 0, x: 0 }}
          transition={{ duration: 0.84, ease }}
        />
      </div>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className={'piece pellet p' + i}>
          <motion.img
            key={index}
            src={'/art/gum' + i + '.webp'}
            alt=""
            initial={reduced ? false : { scale: 0.4, y: 32, rotate: -55 }}
            animate={{ scale: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.75, delay: i * 0.045, ease }}
          />
        </div>
      ))}
      <div className="stamp">
        <span>
          Zero
          <br />
          sugar
        </span>
      </div>
    </div>
  )
}

function App() {
  const bag = useBag()
  const [{ index, direction }, setFlavor] = useState({ index: 0, direction: 1 })
  const [quantity, setQuantity] = useState(1)
  const reduced = useReducedMotion()
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const f = flavors[index]
  const select = (i: number, dir = i > index ? 1 : -1) => {
    if (i === index) return
    setFlavor({ index: i, direction: dir })
    setQuantity(1)
  }
  const step = (dir: number) => select((index + dir + flavors.length) % flavors.length, dir)
  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', f.color)
  }, [f])
  useEffect(() => {
    const warm = () =>
      flavors.forEach(({ front, rear }) => {
        new Image().src = front
        new Image().src = rear
      })
    const timer = setTimeout(warm, 1000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <main style={{ '--theme': f.color, '--hue': f.hue + 'deg' } as CSSProperties}>
      <div className="opening" id="flavors">
        <section
          className={'hero ' + f.id}

          aria-label="Slushy flavors"
          onTouchStart={(e) => {
            const t = e.touches[0]
            swipe.current =
              e.touches.length === 1 && !(e.target as Element).closest('button,dialog,header')
                ? { x: t.clientX, y: t.clientY }
                : null
          }}
          onTouchEnd={(e) => {
            if (!swipe.current) return
            const dx = e.changedTouches[0].clientX - swipe.current.x
            const dy = e.changedTouches[0].clientY - swipe.current.y
            if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1)
            swipe.current = null
          }}
        >
          <Header open={bag.open} count={bag.count} />
          <div className="composition">
            <Stage index={index} direction={direction} />
            <div className="headline">
              <div className="kicker">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, i) => (
                    <path
                      key={i}
                      d="M12 0V24"
                      transform={'rotate(' + 30 * i + ' 12 12)'}
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                  ))}
                </svg>
                Sugar-free gum <i /> 0{index + 1} / 05
              </div>
              <h1
                aria-live="polite"
                aria-label={index === 0 || index === 2 ? f.name : f.lines.join(' ')}
              >
                {f.lines.map((line, i) => (
                  <span key={index + '-' + i}>
                    <motion.b
                      initial={reduced ? false : { y: direction * 100 + '%' }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.62, ease, delay: i * 0.055 }}
                    >
                      {line}
                    </motion.b>
                  </span>
                ))}
              </h1>
            </div>
            <div className="order">
              <motion.p
                key={index}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38 }}
              >
                {f.copy}
              </motion.p>
              <Details index={index} />
              <div className="actions">
                <div className="quantity">
                  <button
                    aria-label="Decrease quantity"
                    disabled={quantity === 1}
                    onClick={() => setQuantity(quantity - 1)}
                  >
                    <Minus size={19} />
                  </button>
                  <output aria-label="Quantity">{quantity}</output>
                  <button
                    aria-label="Increase quantity"
                    disabled={quantity === 99}
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus size={19} />
                  </button>
                </div>
                <motion.button
                  className="add"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => bag.add(index, quantity)}
                >
                  Add to bag <i /> {formatPrice(quantity)}
                </motion.button>
              </div>
            </div>
          </div>
          <div
            className="selector"
            role="group"
            aria-label="Choose a flavor"
            onKeyDown={(e) => {
              if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
              e.preventDefault()
              const dir = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : -1
              e.currentTarget
                .querySelectorAll('button')
                [((index + dir + 5) % 5) + 1].focus({ preventScroll: true })
              step(dir)
            }}
          >
            <button className="arrow" aria-label="Previous flavor" onClick={() => step(-1)}>
              <ArrowUp />
            </button>
            {flavors.map((item, i) => (
              <button
                key={item.id}
                aria-label={item.name}
                aria-pressed={i === index}
                className="choice"
                onClick={() => select(i)}
              >
                <img alt="" src={item.tin} />
                <span aria-hidden="true">{item.name}</span>
              </button>
            ))}
            <button className="arrow" aria-label="Next flavor" onClick={() => step(1)}>
              <ArrowDown />
            </button>
          </div>
          <a className="scroll" href="#open-tin">
            <ArrowDown />
            Scroll to open
          </a>
        </section>
        <div id="open-tin" aria-hidden="true" />
      </div>
      <Story
        selectFlavor={(i) => {
          select(i)
          document.querySelectorAll<HTMLButtonElement>('.choice')[i].focus({ preventScroll: true })
          history.replaceState(null, '', '#flavors')
          window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
        }}
      />
      {bag.drawer}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
