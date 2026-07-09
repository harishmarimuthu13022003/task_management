'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema } from '../../schemas/task';
import aiService from '../../services/ai.service';
import teamsService from '../../services/teams.service';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import { X, Sparkles, Loader2, Save, ChevronDown } from 'lucide-react';

export default function TaskFormModal({ isOpen, onClose, onSubmit, task = null, isSubmitting = false }) {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [teamMembers, setTeamMembers] = useState([]);
  const [teams, setTeams] = useState([]);

  const isTeamMember = user?.role === 'TeamMember';
  const isAdmin = user?.role === 'Admin';
  const isPM = user?.role === 'ProjectManager';
  const isAssignee = task && (task.assignedTo?._id === user?._id || task.assignedTo === user?._id || task.userId === user?._id);
  const cannotEditDetails = false;
  const cannotEditStatus = false;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'Medium',
      status: 'To Do',
      dueDate: '',
      assignedTo: '',
      teamId: '',
    },
  });

  // Reset form values when modal opens or active task changes
  useEffect(() => {
    if (isOpen) {
      if (task) {
        reset({
          title: task.title || '',
          description: task.description || '',
          priority: task.priority || 'Medium',
          status: task.status || 'To Do',
          dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
          assignedTo: task.assignedTo?._id || task.assignedTo || '',
          teamId: task.teamId?._id || task.teamId || '',
        });
      } else {
        reset({
          title: '',
          description: '',
          priority: 'Medium',
          status: 'To Do',
          dueDate: '',
          assignedTo: '',
          teamId: '',
        });
      }
    }
  }, [isOpen, task, reset]);

  // Watch Title & Description for the AI Suggest button state
  const titleValue = watch('title');
  const descriptionValue = watch('description');

  // Determine if team selector should be enabled (title & description required)
  const canSelectTeam = titleValue && titleValue.trim() !== '' && descriptionValue && descriptionValue.trim() !== '';

  // Watch selected teamId to refetch members when it changes (only when allowed)
  const watchedTeamId = watch('teamId');

  useEffect(() => {
    // Fetch teams list for Admins (PMs have a single team)
    const fetchTeams = async () => {
      if (isAdmin) {
        try {
          const data = await teamsService.getTeams();
          setTeams(data?.data?.teams || data?.teams || []);
        } catch (err) {
          console.error('Failed to fetch teams', err);
          setTeams([]);
        }
      }
    };
    fetchTeams();

    // Fetch members for the selected team
    const fetchMembers = async () => {
      try {
        const teamId = task?.teamId || watchedTeamId || user?.teamId || '';
        if (!teamId) {
          setTeamMembers([]);
          return;
        }
        const members = await teamsService.getTeamMembers(teamId);
        setTeamMembers(members);
      } catch (err) {
        console.error('Failed to fetch team members', err);
        setTeamMembers([]);
      }
    };
    fetchMembers();
  }, [isOpen, watchedTeamId, canSelectTeam, isAdmin, user, task]);

  const handleAiSuggest = async () => {
    if (!titleValue || titleValue.trim() === '') {
      showToast('Please enter a task title first so the AI has context!', 'warning');
      return;
    }

    setAiSuggesting(true);
    showToast('AI is brainstorming suggestions...', 'info');
    
    // Clear old description immediately
    setValue('description', '', { shouldDirty: true, shouldValidate: true });

    try {
      // Pass empty string as context to overwrite and generate a fresh suggestion every time
      const data = await aiService.suggest(titleValue, '');
      if (data.success && data.data) {
        const { description, priority } = data.data;

        // Populate inputs with suggested content
        setValue('description', description, { shouldDirty: true, shouldValidate: true });
        setValue('priority', priority, { shouldDirty: true, shouldValidate: true });

        showToast('AI successfully completed suggestions!', 'success');
      } else {
        showToast('Failed to retrieve AI suggestions', 'error');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Could not reach AI suggest service';
      showToast(errorMsg, 'error');
    } finally {
      setAiSuggesting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-lg transform rounded-2xl border border-border bg-card p-6 shadow-xl transition-all animate-scale-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 pb-4">
          <h3 className="text-lg font-bold text-foreground">
            {task ? 'Edit Task' : 'Create New Task'}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors focus:outline-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-semibold text-foreground">
              Task Title <span className="text-destructive">*</span>
            </label>
            <input
              id="title"
              type="text"
              autoComplete="off"
              className={`mt-1.5 block w-full rounded-lg border bg-background px-3 py-2 text-foreground shadow-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm ${errors.title ? 'border-destructive focus:border-destructive focus:ring-destructive' : 'border-border'}`}
              placeholder="e.g. Implement Oauth Login"
              {...register('title')}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description with AI Assist */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="description" className="block text-sm font-semibold text-foreground">
                Description
              </label>

              <button
                type="button"
                onClick={handleAiSuggest}
                disabled={aiSuggesting || !titleValue || cannotEditDetails}
                className="flex items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary transition-all hover:bg-primary/10 disabled:opacity-50 disabled:pointer-events-none focus:outline-none"
              >
                {aiSuggesting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    AI Suggest
                  </>
                )}
              </button>
            </div>
            <textarea
              id="description"
              rows={4}
              disabled={cannotEditDetails}
              className={`mt-1.5 block w-full rounded-lg border bg-background px-3 py-2 text-foreground shadow-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm ${errors.description ? 'border-destructive focus:border-destructive' : 'border-border'
                } ${cannotEditDetails ? 'opacity-70 cursor-not-allowed bg-secondary/30' : ''}`}
              placeholder="Provide context or click AI Suggest to auto-fill..."
              {...register('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Grid fields: Priority, Status, DueDate */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="priority" className="block text-sm font-semibold text-foreground">
                Priority
              </label>
              <div className="relative mt-1.5">
                <select
                  id="priority"
                  disabled={cannotEditDetails}
                  className={`block w-full appearance-none rounded-lg border border-border bg-background px-3 py-2 pr-10 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm ${cannotEditDetails ? 'opacity-70 cursor-not-allowed bg-secondary/30' : ''}`}
                  {...register('priority')}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground/60">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-semibold text-foreground">
                Status
              </label>
              <div className="relative mt-1.5">
                <select
                  id="status"
                  disabled={cannotEditStatus}
                  className={`block w-full appearance-none rounded-lg border border-border bg-background px-3 py-2 pr-10 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm ${cannotEditStatus ? 'opacity-70 cursor-not-allowed bg-secondary/30' : ''}`}
                  {...register('status')}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground/60">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
          

  {/* Due Date */}
  <div>
    <label htmlFor="dueDate" className="block text-sm font-semibold text-foreground">
      Due Date
    </label>
    <input
      id="dueDate"
      type="date"
      disabled={cannotEditDetails}
      className={`mt-1.5 block w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm ${cannotEditDetails ? "opacity-70 cursor-not-allowed bg-secondary/30" : ""}`}
      {...register("dueDate")}
    />
  </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 border-t border-border/60 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg bg-secondary px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary/80 focus:outline-none disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/95 focus:outline-none disabled:pointer-events-none disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {task ? 'Update Task' : 'Create Task'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
