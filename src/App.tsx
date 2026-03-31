import { useEffect, useState } from 'react'
import { DndContext, PointerSensor, useSensor, useSensors, closestCorners } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { supabase } from './superbase'
import type { Task, Status, Priority } from './type'
import Column from './components/Column'
import TaskModal from './components/TaskModal'

const COLUMNS: Status[] = ['todo', 'in_progress', 'in_review', 'done']

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [modalStatus, setModalStatus] = useState<Status | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, {
    activationConstraint: { distance: 5 }
  }))

  useEffect(() => {
    initSession()
  }, [])

  async function initSession() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      await supabase.auth.signInAnonymously()
    }
    fetchTasks()
  }

  async function fetchTasks() {
    setLoading(true)
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: true })
    setTasks(data ?? [])
    setLoading(false)
  }

  async function createTask(task: {
    title: string
    description: string
    priority: Priority
    due_date: string
    status: Status
  }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('tasks')
      .insert({ ...task, user_id: user.id })
      .select()
      .single()
    if (data) setTasks(prev => [...prev, data])
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return

    const taskId = active.id as string
    const newStatus = over.id as Status

    if (!COLUMNS.includes(newStatus)) return

    const task = tasks.find(t => t.id === taskId)
    if (!task || task.status === newStatus) return

    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t))

    await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', taskId)
  }

  return (
    <div>
      <div className="board-header">
        <div>
          <div className="board-title">My Board</div>
          <div className="board-subtitle">
            {tasks.length} task{tasks.length !== 1 ? 's' : ''}
          </div>
        </div>
        <button className="new-task-btn" onClick={() => setModalStatus('todo')}>
          + New Task
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="board-columns">
          {loading
            ? COLUMNS.map(col => (
                <div key={col} className="column">
                  <div className="column-header">
                    <div className="column-title">
                      <span className="column-dot" style={{ background: '#333' }} />
                      <span style={{ background: '#222', borderRadius: 4, width: 80, height: 14, display: 'inline-block' }} />
                    </div>
                  </div>
                  <div className="column-body">
                    {[1,2].map(i => <div key={i} className="skeleton" />)}
                  </div>
                </div>
              ))
            : COLUMNS.map(col => (
                <Column
                  key={col}
                  status={col}
                  tasks={tasks.filter(t => t.status === col)}
                  onAddTask={setModalStatus}
                />
              ))
          }
        </div>
      </DndContext>

      {modalStatus && (
        <TaskModal
          defaultStatus={modalStatus}
          onClose={() => setModalStatus(null)}
          onSave={createTask}
        />
      )}
    </div>
  )
}