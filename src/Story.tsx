import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUp, ArrowUpRight, Coffee, Heart, Plus } from 'lucide-react'
import { flavors } from './flavors'
import './story.css'

gsap.registerPlugin(ScrollTrigger)

const phrases = ['Sugar-free gum', 'Five flavors', 'Pocket-sized tins', 'Big on flavor']
const lineup = [2, 1, 0, 3, 4]
const questions = [
  {
    question: 'Which flavor should I try first?',
    answer:
      'Watermelon is our pick for that classic slushie taste. Go for lemon or apple if you like a little tang, blueberry for a mellow chew, or mint for an icy finish.',
  },
  {
    question: 'Is every flavor sugar-free?',
    answer: 'Yes, all five flavors are sugar-free, right down to the sweet watermelon and blueberry.',
  },
  {
    question: 'Can I mix flavors in one bag?',
    answer:
      'Absolutely. Pick a flavor, add a tin, then come back for another. You can change quantities or remove tins in your bag.',
  },
  {
    question: 'Where do you deliver?',
    answer:
      'Slushy is a fictional brand made for a design portfolio. You can try the whole shopping experience, but checkout is a demo. No payments are taken and no tins are shipped.',
  },
]

function Spark() {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M17 0h6l-1 14 9-11 5 5-11 10 15-2v7l-15-1 11 9-5 5-9-11 1 15h-6l1-15-10 11-4-5 11-9-15 1v-7l15 2L4 8l4-5 10 11Z" />
    </svg>
  )
}

function FAQ() {
  const [active, setActive] = useState<number | null>(null)

  return (
    <section className="story-faq" id="faq" aria-labelledby="faq-title">
      <div className="story-faq-inner">
        <h2 id="faq-title">
          Any{' '}
          <span>
            questions?
            <svg viewBox="0 0 360 28" aria-hidden="true">
              <path
                d="M4 23Q159 -4 354 10M141 23Q232 13 311 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h2>
        <div className="story-questions">
          {questions.map(({ question, answer }, index) => {
            const expanded = active === index
            return (
              <div className="story-question" key={question}>
                <h3>
                  <button
                    type="button"
                    aria-controls={`answer-${index}`}
                    aria-expanded={expanded}
                    onClick={() => setActive(expanded ? null : index)}
                  >
                    {question}
                    <Plus aria-hidden="true" />
                  </button>
                </h3>
                <div className="story-answer" id={`answer-${index}`} aria-hidden={!expanded}>
                  <div>
                    <p>{answer}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default function Story({ selectFlavor }: { selectFlavor: (index: number) => void }) {
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia(root)
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('.story-track', {
        xPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: '.story-ribbon', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      gsap.from('.story-copy > *', {
        y: 30,
        opacity: 0,
        stagger: 0.06,
        duration: 0.55,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.story-copy', start: 'top 90%', once: true },
      })
      gsap.from('.story-choice', {
        xPercent: (i) => (2 - i) * 55,
        yPercent: 18,
        rotation: (i) => (2 - i) * 12,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.story-fan', start: 'top bottom', end: 'center 67%', scrub: true },
      })
      gsap.from('.story-faq h2, .story-question', {
        opacity: 0,
        y: 20,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.story-faq', start: 'top 88%', once: true },
      })
    })
    return () => media.revert()
  }, [])

  return (
    <div className="slushy-story" ref={root}>
      <section id="story" aria-labelledby="story-title">
        <div className="story-ribbon" aria-hidden="true">
          <div className="story-slant">
            <div className="story-track">
              {Array.from({ length: 4 }, (_, i) =>
                phrases.map((phrase) => (
                  <span key={i + phrase}>
                    <Spark />
                    {phrase}
                  </span>
                )),
              )}
            </div>
          </div>
        </div>
        <div className="story-copy">
          <p className="story-label">
            <Spark /> Our story <Spark />
          </p>
          <h2 id="story-title">A slushie in your pocket.</h2>
          <p>
            We grew up arguing over which slushie to get at the corner store. The one thing we agreed on?
            That first icy sip should last longer. So we turned it into gum.
          </p>
        </div>
        <div className="story-fan" role="group" aria-label="Explore the flavors">
          {lineup.map((index) => {
            const flavor = flavors[index]
            return (
              <button
                type="button"
                key={flavor.id}
                className="story-choice"
                aria-label={`Explore ${flavor.name}`}
                onClick={() => selectFlavor(index)}
              >
                <img src={flavor.tin} alt="" loading="lazy" decoding="async" draggable="false" />
                <span>
                  {flavor.name}
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </button>
            )
          })}
        </div>
      </section>
      <FAQ />
      <footer className="story-footer">
        <a className="story-logo" href="#flavors">
          Slushy
        </a>
        <div className="story-footer-credit">
          <small>Slushy is a fictional gum brand.</small>
          <p>
            <span className="story-credit-made">
              Created with <Heart aria-label="love" role="img" fill="currentColor" /> &amp;{' '}
              <Coffee aria-label="coffee" role="img" /> by
            </span>{' '}
            <a href="https://artabidkhori.com" target="_blank" rel="noopener noreferrer">
              Arta Bidkhori
              <span className="story-credit-site">
                artabidkhori.com <ArrowUpRight aria-hidden="true" />
              </span>
            </a>
          </p>
        </div>
        <a className="story-top" href="#flavors">
          Back to top <ArrowUp aria-hidden="true" />
        </a>
      </footer>
    </div>
  )
}
