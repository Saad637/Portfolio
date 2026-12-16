import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ProjectImage } from './ProjectCard'
import { assetUrl } from '../../utils/assets'

/**
 * All screenshots of a project: a large image with previous/next buttons,
 * swipe on touch screens, arrow keys, and a row of thumbnails underneath.
 */
export default function ProjectGallery({ project }) {
  const images = project.images
  const [index, setIndex] = useState(0)
  const [touchX, setTouchX] = useState(null)
  const count = images.length
  const go = (step) => setIndex((i) => (i + step + count) % count)

  if (count <= 1) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-xl border border-line">
        <ProjectImage project={project} />
      </div>
    )
  }

  const navBtn =
    'absolute top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75'

  return (
    <div
      className="space-y-3"
      role="region"
      aria-roledescription="gallery"
      aria-label={`${project.title} screenshots`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1)
        if (e.key === 'ArrowRight') go(1)
      }}
    >
      <div
        className="relative aspect-video overflow-hidden rounded-xl border border-line bg-surface-2"
        onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX === null) return
          const dx = e.changedTouches[0].clientX - touchX
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
          setTouchX(null)
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={index} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <ProjectImage project={project} src={images[index]} />
          </motion.div>
        </AnimatePresence>

        <button type="button" onClick={() => go(-1)} className={`${navBtn} left-3`} aria-label="Previous screenshot">
          <ChevronLeft size={20} />
        </button>
        <button type="button" onClick={() => go(1)} className={`${navBtn} right-3`} aria-label="Next screenshot">
          <ChevronRight size={20} />
        </button>
        <span className="absolute right-3 bottom-3 rounded-md bg-black/60 px-2 py-0.5 font-mono text-xs text-white" aria-live="polite">
          {index + 1} / {count}
        </span>
      </div>

      <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Choose a screenshot">
        {images.map((src, i) => (
          <li key={`${i}-${src.slice(-16)}`} className="shrink-0">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show screenshot ${i + 1}`}
              aria-current={i === index ? 'true' : undefined}
              className={`block h-14 w-24 overflow-hidden rounded-md border-2 transition-all ${i === index ? 'border-accent' : 'border-transparent opacity-60 hover:opacity-100'}`}
            >
              <img src={assetUrl(src)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
