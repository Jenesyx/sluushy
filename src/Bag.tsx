import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { flavors } from './flavors'
import './bag.css'

const storageKey = 'slushy.bag.v1'
const maxQuantity = 99
type Quantities = Record<string, number>
type Screen = 'bag' | 'review' | 'complete'

export function formatPrice(quantity: number) {
  return `€${((quantity * 390) / 100).toFixed(2)}`
}

function readBag(): Quantities {
  const items: Quantities = {}
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    for (const { id } of flavors) {
      const quantity = saved?.[id]
      if (Number.isInteger(quantity) && quantity > 0) items[id] = Math.min(quantity, maxQuantity)
    }
  } catch {
    // Storage can be blocked in private browsing.
  }
  return items
}

export function useBag() {
  const [items, setItems] = useState(readBag)
  const [visible, setVisible] = useState(false)
  const [screen, setScreen] = useState<Screen>('bag')
  const [notice, setNotice] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const selected = flavors.filter(({ id }) => items[id] > 0)
  const count = selected.reduce((total, { id }) => total + items[id], 0)
  const review = screen === 'review'
  const complete = screen === 'complete'

  useEffect(() => {
    try {
      if (Object.keys(items).length) localStorage.setItem(storageKey, JSON.stringify(items))
      else localStorage.removeItem(storageKey)
    } catch {
      // The bag still works in memory.
    }
  }, [items])

  useLayoutEffect(() => {
    const el = dialog.current
    if (!visible || !el) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    el.showModal()
    return () => {
      el.close()
      root.style.overflow = previousOverflow
    }
  }, [visible])

  useLayoutEffect(() => {
    if (!visible) return
    title.current?.focus({ preventScroll: true })
    if (list.current) list.current.scrollTop = 0
  }, [visible, screen, count === 0])

  function open() {
    setNotice('')
    setScreen('bag')
    setVisible(true)
  }

  function update(id: string, quantity: number) {
    setNotice(quantity > maxQuantity ? `You can add up to ${maxQuantity} tins of each flavor.` : '')
    setItems((previous) => {
      const next = { ...previous }
      if (quantity > 0) next[id] = Math.min(quantity, maxQuantity)
      else delete next[id]
      return next
    })
  }

  function add(index: number, quantity: number) {
    const flavor = flavors[index]
    if (!flavor || !Number.isInteger(quantity) || quantity <= 0) return
    open()
    update(flavor.id, (items[flavor.id] ?? 0) + quantity)
  }

  function proceed() {
    setNotice('')
    if (review) {
      setItems({})
      setScreen('complete')
    } else {
      setScreen('review')
    }
  }

  const drawer = createPortal(
    <dialog
      className="bag-drawer"
      ref={dialog}
      aria-labelledby="bag-title"
      onCancel={(event) => {
        event.preventDefault()
        setVisible(false)
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) setVisible(false)
      }}
    >
      <div className="bag-content">
        <div className="bag-header">
          <h2 id="bag-title" ref={title} tabIndex={-1}>
            {review ? 'Review order' : complete ? 'Demo order' : 'Your bag'}
          </h2>
          <button
            type="button"
            className="bag-close"
            aria-label="Close bag"
            onClick={() => setVisible(false)}
          >
            <X size={23} />
          </button>
        </div>
        {count > 0 ? (
          <>
            <ul className="bag-list" ref={list} key={screen}>
              {selected.map(({ id, name, color, tin }) => (
                <li className="bag-line" key={id}>
                  <div className="bag-photo" style={{ backgroundColor: color }}>
                    <img src={tin} alt="" width="90" height="90" />
                  </div>
                  <div className="bag-details">
                    <strong>{name}</strong>
                    {review ? (
                      <span>
                        {items[id]} × {formatPrice(1)}
                      </span>
                    ) : (
                      <div className="bag-stepper">
                        <button
                          type="button"
                          aria-label={`Decrease ${name} quantity`}
                          disabled={items[id] === 1}
                          onClick={() => update(id, items[id] - 1)}
                        >
                          <Minus size={16} />
                        </button>
                        <span>{items[id]}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${name} quantity`}
                          disabled={items[id] === maxQuantity}
                          onClick={() => update(id, items[id] + 1)}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="bag-line-total">
                    <strong>{formatPrice(items[id])}</strong>
                    {!review && (
                      <button type="button" aria-label={`Remove ${name}`} onClick={() => update(id, 0)}>
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="bag-summary">
              {notice && <p role="status">{notice}</p>}
              <div className="bag-subtotal" aria-live="polite" aria-atomic="true">
                <span>
                  {review ? 'Total' : 'Subtotal'} ({count} {count === 1 ? 'tin' : 'tins'})
                </span>
                <strong>{formatPrice(count)}</strong>
              </div>
              {review && <p>This is a demo. No payment will be taken and nothing will be shipped.</p>}
              <button type="button" className="bag-action" onClick={proceed}>
                {review ? 'Confirm demo order' : 'Demo checkout'} <ArrowRight size={20} />
              </button>
              {review && (
                <button type="button" className="bag-back" onClick={() => setScreen('bag')}>
                  <ArrowLeft size={17} /> Edit bag
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="bag-empty" role="status">
            <div className="bag-stamp">{complete ? <Check size={44} /> : <ShoppingBag size={40} />}</div>
            <h3>{complete ? 'Order confirmed!' : 'Your bag is empty'}</h3>
            <p>
              {complete
                ? 'Thanks for trying Slushy. Nothing was charged or shipped.'
                : 'Pick a flavor to get started.'}
            </p>
            <button
              type="button"
              className="bag-action"
              onClick={() => {
                setVisible(false)
                window.scrollTo(0, 0)
              }}
            >
              {complete ? 'Back to flavors' : 'Explore flavors'} <ArrowRight size={20} />
            </button>
          </div>
        )}
      </div>
    </dialog>,
    document.body,
  )

  return { count, add, open, drawer }
}
