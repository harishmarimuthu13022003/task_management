'use client';

import React from 'react';
import { formatDate, isOverdue } from '../../utils/date';
import { Calendar, Edit, Trash2, AlertCircle, ChevronDown } from 'lucide-react';

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const isTaskOverdue = isOverdue(task.dueDate) && task.status !== 'Done';

  const priorityColors = {
    Low: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    Medium: 'bg-warning/10 text-warning border-warning/20',
    High: 'bg-destructive/10 text-destructive border-destructive/20',
  };

  const statusColors = {
    'To Do': 'bg-secondary text-muted-foreground',
    'In Progress': 'bg-warning/10 text-warning border border-warning/20',
    'Done': 'bg-success/10 text-success border border-success/20 line-through opacity-75',
  };

  const handleStatusSelect = (e) => {
    onStatusChange(task._id, e.target.value);
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-200 animate-slide-up">
      <div className="space-y-4">
        {/* Header: Title and Options */}
        <div className="flex items-start justify-between gap-4">
          <h3 className={`text-base font-bold text-foreground line-clamp-1 ${task.status === 'Done' ? 'line-through text-muted-foreground' : ''}`}>
            {task.title}
          </h3>
          
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => onEdit(task)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors focus:outline-none"
              title="Edit Task"
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(task._id)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors focus:outline-none"
              title="Delete Task"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Description */}
        <p className={`text-sm text-muted-foreground line-clamp-3 min-h-[40px] whitespace-pre-wrap ${task.status === 'Done' ? 'opacity-70' : ''}`}>
          {task.description || 'No description provided.'}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-border/60 space-y-4">
        {/* Details: Priority, DueDate */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Priority Badge */}
          <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${priorityColors[task.priority] || 'bg-muted text-muted-foreground border-border'}`}>
            {task.priority} Priority
          </span>

          {/* Due Date Indicator */}
          {task.dueDate && (
            <div className={`flex items-center gap-1 font-medium ${isTaskOverdue ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`}>
              {isTaskOverdue ? <AlertCircle className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
              <span>{formatDate(task.dueDate)}</span>
              {isTaskOverdue && <span className="font-bold font-sans">(Overdue)</span>}
            </div>
          )}
        </div>

        {/* Status Dropdown */}
        <div className="flex items-center justify-between gap-3 bg-secondary/40 p-2 rounded-xl border border-border/50">
          <span className="text-xs font-semibold text-muted-foreground pl-1">Status:</span>
          <div className="relative">
            <select
              value={task.status}
              onChange={handleStatusSelect}
              className={`appearance-none rounded-lg pl-2.5 pr-7 py-1.5 text-xs font-semibold border-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary ${statusColors[task.status] || 'bg-muted text-muted-foreground'}`}
            >
              <option value="To Do" className="bg-card text-foreground font-semibold">To Do</option>
              <option value="In Progress" className="bg-card text-foreground font-semibold">In Progress</option>
              <option value="Done" className="bg-card text-foreground font-semibold">Done</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-muted-foreground/60">
              <ChevronDown className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
