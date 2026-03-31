import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from '../type'

interface Props {
  task: Task
}

function getDueDateStatus(due_date?: string) {
  if (!due_date) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(due_date)
  const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'overdue'
  if (diffDays <= 2) return 'due-soon'
  return 'normal'
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TaskCard({ task }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const dueDateStatus = getDueDateStatus(task.due_date)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="task-card"
      {...attributes}
      {...listeners}
    >
      <div className="task-card-title">{task.title}</div>
      {task.description && (
        <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', lineHeight: 1.4 }}>
          {task.description}
        </div>
      )}
      <div className="task-card-footer">
        <span className={`priority-badge priority-${task.priority}`}>
          {task.priority}
        </span>
        {task.due_date && (
          <span className={`due-date ${dueDateStatus !== 'normal' ? dueDateStatus : ''}`}>
            {dueDateStatus === 'overdue' && '⚠ '}
            {formatDate(task.due_date)}
          </span>
        )}
      </div>
    </div>
  )
}