'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import tasksService from '../../services/tasks.service';

// Components
import Navbar from '../../components/layout/Navbar';
import TaskFilters from '../../components/dashboard/TaskFilters';
import TaskCard from '../../components/tasks/TaskCard';
import TaskFormModal from '../../components/tasks/TaskFormModal';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';

// Icons
import { Plus, ListTodo, CheckCircle, Clock, BarChart3, Loader2, Sparkles } from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  // State Management
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'All', priority: 'All' });
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Confirmation dialog states
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Fetch tasks helper
  const fetchTasks = async (activeFilters) => {
    setTasksLoading(true);
    try {
      const data = await tasksService.getTasks(activeFilters);
      if (data.success) {
        setTasks(data.data.tasks);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      showToast('Failed to load tasks. Please try reloading.', 'error');
    } finally {
      setTasksLoading(false);
    }
  };

  // Fetch tasks on filters change
  useEffect(() => {
    if (user) {
      fetchTasks(filters);
    }
  }, [user, filters]);

  // Statistics calculation
  const stats = useMemo(() => {
    const total = tasks.length;
    const todo = tasks.filter((t) => t.status === 'To Do').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const done = tasks.filter((t) => t.status === 'Done').length;
    return { total, todo, inProgress, done };
  }, [tasks]);

  // CRUD actions
  const handleOpenCreateModal = () => {
    setActiveTask(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setActiveTask(task);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data) => {
    setFormSubmitting(true);
    try {
      let response;
      if (activeTask) {
        // Update existing task
        response = await tasksService.updateTask(activeTask._id, data);
        if (response.success) {
          showToast('Task updated successfully!', 'success');
          // Refresh list locally
          setTasks((prev) =>
            prev.map((t) => (t._id === activeTask._id ? response.data.task : t))
          );
        }
      } else {
        // Create new task
        response = await tasksService.createTask(data);
        if (response.success) {
          showToast('Task created successfully!', 'success');
          // Prepend new task to state
          setTasks((prev) => [response.data.task, ...prev]);
        }
      }
      setIsFormOpen(false);
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to save task';
      showToast(msg, 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (id) => {
    setDeleteTaskId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleteSubmitting(true);
    try {
      const response = await tasksService.deleteTask(deleteTaskId);
      if (response.success) {
        showToast('Task deleted successfully.', 'success');
        setTasks((prev) => prev.filter((t) => t._id !== deleteTaskId));
      }
      setIsDeleteOpen(false);
    } catch (error) {
      showToast('Failed to delete task.', 'error');
    } finally {
      setDeleteSubmitting(false);
      setDeleteTaskId(null);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    // Perform optimistic state update
    const previousTasks = [...tasks];
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      const response = await tasksService.updateTask(taskId, { status: newStatus });
      if (response.success) {
        showToast(`Task status updated to "${newStatus}"`, 'success');
      } else {
        // Rollback state
        setTasks(previousTasks);
        showToast('Failed to update status.', 'error');
      }
    } catch (error) {
      // Rollback state
      setTasks(previousTasks);
      showToast('Failed to update status.', 'error');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Welcome back, {user.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Here is an overview of your current tasks and actions.
            </p>
          </div>

          {user.role !== 'TeamMember' && (
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/95 focus:outline-none"
            >
              <Plus className="h-4.5 w-4.5" />
              Add New Task
            </button>
          )}
        </div>

        {/* Stats Grid */}
        <section className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary border border-primary/10">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Tasks</p>
              <h3 className="text-2xl font-bold text-foreground mt-0.5">{stats.total}</h3>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/5 text-destructive border border-destructive/10">
              <ListTodo className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">To Do</p>
              <h3 className="text-2xl font-bold text-foreground mt-0.5">{stats.todo}</h3>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning/5 text-warning border border-warning/10">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">In Progress</p>
              <h3 className="text-2xl font-bold text-foreground mt-0.5">{stats.inProgress}</h3>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/5 text-success border border-success/10">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed</p>
              <h3 className="text-2xl font-bold text-foreground mt-0.5">{stats.done}</h3>
            </div>
          </div>
        </section>

        {/* Filters Section */}
        <section className="mb-8">
          <TaskFilters filters={filters} setFilters={setFilters} />
        </section>

        {/* Tasks List Grid */}
        <section>
          {tasksLoading ? (
            /* Skeleton Loading Grid */
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5 animate-pulse">
                  <div className="flex justify-between items-center gap-4">
                    <div className="h-5 bg-muted rounded w-2/3" />
                    <div className="h-7 bg-muted rounded w-16" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-5/6" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                  <div className="h-10 bg-muted rounded-xl w-full pt-4 border-t border-border" />
                </div>
              ))}
            </div>
          ) : tasks.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center justify-center border border-dashed border-border bg-card/45 rounded-3xl p-16 text-center shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-muted-foreground shadow-sm">
                <ListTodo className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-foreground">No tasks found</h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-sm">
                {filters.status !== 'All' || filters.priority !== 'All'
                  ? 'No tasks match your filter selections. Try clearing your filters.'
                  : 'Start organizing your workday by creating your very first task! Click the button below to get started.'}
              </p>
              
              <div className="mt-6 flex gap-3">
                {filters.status !== 'All' || filters.priority !== 'All' ? (
                  <button
                    onClick={() => setFilters({ status: 'All', priority: 'All' })}
                    className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary transition-colors focus:outline-none"
                  >
                    Clear Filters
                  </button>
                ) : (
                  <button
                    onClick={handleOpenCreateModal}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/95 focus:outline-none"
                  >
                    <Plus className="h-4.5 w-4.5" />
                    Add Task
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Active Task Grid */
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={handleOpenEditModal}
                  onDelete={handleOpenDeleteDialog}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Task Creation & Edit Form Modal */}
      <TaskFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        task={activeTask}
        isSubmitting={formSubmitting}
      />

      {/* Deletion Warning Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteOpen}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action is permanent and cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
        isSubmitting={deleteSubmitting}
      />
    </div>
  );
}
