import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { taskAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import TaskModal from '../components/TaskModal';

const STATUS_COLORS = { pending: '#f59e0b', 'in-progress': '#3b82f6', completed: '#10b981' };
const PRIORITY_COLORS = { low: '#6b7280', medium: '#f59e0b', high: '#ef4444' };

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1, limit: 10 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const { data } = await taskAPI.getAll(params);
      setTasks(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const openCreate = () => { setEditingTask(null); setModalOpen(true); };
  const openEdit = (task) => { setEditingTask(task); setModalOpen(true); };
  const handleModalClose = (refresh) => {
    setModalOpen(false);
    if (refresh) fetchTasks();
  };

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value, page: 1 }));
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            Welcome, <strong>{user?.name}</strong> — {isAdmin ? '🛡 Admin' : '👤 User'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ New Task</button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input
          className="filter-input"
          name="search" type="text"
          placeholder="Search tasks…"
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select name="priority" value={filters.priority} onChange={handleFilterChange} className="filter-select">
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="loader">Loading tasks…</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <p>No tasks found. Create your first task!</p>
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
            <div key={task._id} className="task-card">
              <div className="task-card-header">
                <h3 className="task-title">{task.title}</h3>
                <span
                  className="badge"
                  style={{ background: STATUS_COLORS[task.status] + '22', color: STATUS_COLORS[task.status] }}
                >
                  {task.status}
                </span>
              </div>
              {task.description && <p className="task-desc">{task.description}</p>}
              <div className="task-meta">
                <span
                  className="badge"
                  style={{ background: PRIORITY_COLORS[task.priority] + '22', color: PRIORITY_COLORS[task.priority] }}
                >
                  {task.priority} priority
                </span>
                {task.dueDate && (
                  <span className="task-due">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                )}
                {isAdmin && task.owner && (
                  <span className="task-owner">Owner: {task.owner.name}</span>
                )}
              </div>
              <div className="task-actions">
                <button className="btn btn-sm btn-outline" onClick={() => openEdit(task)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(task._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-sm btn-outline"
            disabled={filters.page <= 1}
            onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
          >← Prev</button>
          <span>Page {pagination.page} of {pagination.pages}</span>
          <button
            className="btn btn-sm btn-outline"
            disabled={filters.page >= pagination.pages}
            onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
          >Next →</button>
        </div>
      )}

      {modalOpen && (
        <TaskModal task={editingTask} onClose={handleModalClose} />
      )}
    </div>
  );
}
