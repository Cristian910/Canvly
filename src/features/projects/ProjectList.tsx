import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useNavigate } from 'react-router-dom'
import { ProjectCard } from './ProjectCard'
import type { Project } from '@/types'

interface ProjectListProps {
  projects: Project[]
}

/**
 * Estimates initial row height to avoid layout shift on first render.
 * The virtualizer replaces this with measured values via measureElement.
 *
 * Base 88px covers header + progress bar.
 * Each phase adds ~24px when expanded (collapsed state has no phases visible).
 */
function estimateSize(_project: Project): number {
  return 88 + 32 // header + metadata — phases are collapsed by default
}

export function ProjectList({ projects }: ProjectListProps) {
  const parentRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const virtualizer = useVirtualizer({
    count: projects.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (i) => estimateSize(projects[i]),
    /**
     * measureElement: after each row renders, the virtualizer reads its real
     * getBoundingClientRect().height. When the user expands a card, the height
     * changes, the ref triggers a measurement, and the virtualizer recalculates
     * all subsequent item positions.
     *
     * This is what makes variable-height virtualization accurate — no manual
     * height bookkeeping.
     */
    measureElement: (el) => el.getBoundingClientRect().height,
    overscan: 5,
    getItemKey: (i) => projects[i].id,
  })

  if (projects.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 text-gray-400">
        <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />
        </svg>
        <p className="text-sm font-medium">No hay proyectos todavía</p>
      </div>
    )
  }

  return (
    <div
      ref={parentRef}
      className="h-full overflow-y-auto"
      style={{ contain: 'strict' }}
    >
      {/* The container has the total virtual height so scrollbar is correct */}
      <div
        style={{ height: virtualizer.getTotalSize(), position: 'relative' }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const project = projects[virtualItem.index]

          return (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              /*
               * ref passed to measureElement: TanStack Virtual reads
               * getBoundingClientRect().height after every render of this div.
               * When AnimatePresence expands the phases section inside ProjectCard,
               * this triggers a re-measure and the virtualizer updates.
               */
              ref={virtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <ProjectCard
                project={project}
                onClick={() => navigate(`/app/projects/${project.id}`)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
