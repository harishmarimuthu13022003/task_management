// src/app/admin/team/[teamId]/page.js
'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '../../../../hooks/useAuth';
import { useToast } from '../../../../context/ToastContext';
import Navbar from '../../../../components/layout/Navbar';
import tasksService from '../../../../services/tasks.service';
import { Loader2 } from 'lucide-react';

export default function TeamDetailPage() {
  const { teamId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) return;
    const fetchTasks = async () => {
      try {
        const res = await tasksService.getTasksByTeam(teamId);
        if (res.success) {
          setTasks(res.data.tasks);
        } else {
          showToast('Failed to load team tasks', 'error');
        }
      } catch (e) {
        console.error(e);
        showToast('Error loading team tasks', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [teamId]);

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Only Admins should access this page
  if (!user || user.role !== 'Admin') {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p className="text-muted-foreground">Access denied.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-foreground">
          Team Tasks
        </h1>
        {loading ? (
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <p className="text-muted-foreground">No tasks found for this team.</p>
        ) : (
          <ul className="space-y-4">
            {tasks.map((task) => (
              <li key={task._id} className="rounded-lg border border-border bg-card p-4 text-card-foreground">
                <p className="font-semibold text-foreground">{task.title}</p>
                <p className="text-sm text-muted-foreground">{task.description}</p>
                <p className="text-xs text-muted-foreground">
                  Priority: {task.priority} | Status: {task.status}
                </p>
                {task.dueDate && (
                  <p className="text-xs text-muted-foreground">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
