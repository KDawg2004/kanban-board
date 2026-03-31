import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Task, Status } from '../type'
import TaskCard from './TaskCard'

interface Props {
  status: Status
  tasks: Task[]
  onAddTask: (status: Status) => void
}

const COLUMN_CONFIG = {
  todo:        { label: 'To Do',      color: '#6366f1' },
  in_progress: { label: 'In Progress', color: '#f59e0b' },
  in_review:   { label: 'In Review',  color: '#8b5cf6' },
  done:        { label: 'Done',       color: '#10b981' },
}

export default function Column({ status, tasks, onAddTask }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const config = COLUMN_CONFIG[status]

  return (
    <div className="column" style={{ borderColor: isOver ? config.color : undefined }}>
      <div className="column-header">
        <div className="column-title">
          <span className="column-dot" style={{ background: config.color }} />
          {config.label}
        </div>
        <span className="column-count">{tasks.length}</span>
      </div>

      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="column-body">
          {tasks.length === 0 && (
            <div className="empty-state">No tasks yet</div>
          )}
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>

      <button className="add-task-btn" onClick={() => onAddTask(status)}>
        + Add task
      </button>
    </div>
  )
}