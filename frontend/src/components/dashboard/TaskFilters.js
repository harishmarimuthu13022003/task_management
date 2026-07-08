'use client';

import React from 'react';
import { Filter, SlidersHorizontal } from 'lucide-react';

export default function TaskFilters({ filters, setFilters }) {
  const statuses = ['All', 'To Do', 'In Progress', 'Done'];
  const priorities = ['All', 'Low', 'Medium', 'High'];

  const handleStatusChange = (status) => {
    setFilters((prev) => ({ ...prev, status }));
  };

  const handlePriorityChange = (priority) => {
    setFilters((prev) => ({ ...prev, priority }));
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-2 text-foreground font-semibold">
        <SlidersHorizontal className="h-4.5 w-4.5 text-muted-foreground" />
        <span>Filter & Sort Tasks</span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Status Filter */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Status
          </label>
          <div className="flex flex-wrap gap-1.5">
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all focus:outline-none ${
                  filters.status === status
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Priority
          </label>
          <div className="flex flex-wrap gap-1.5">
            {priorities.map((priority) => (
              <button
                key={priority}
                onClick={() => handlePriorityChange(priority)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all focus:outline-none ${
                  filters.priority === priority
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                }`}
              >
                {priority}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
