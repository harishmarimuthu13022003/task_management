// src/app/admin/team/[teamId]/page.js
'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '../../../../hooks/useAuth';
import { useToast } from '../../../../context/ToastContext';
import Navbar from '../../../../components/layout/Navbar';
import tasksService from '../../../../services/tasks.service';
import teamsService from '../../../../services/teams.service';
import { Loader2, Plus, User, Mail, Shield } from 'lucide-react';

export default function TeamDetailPage() {
  const { teamId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailToAdd, setEmailToAdd] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const fetchTasksAndMembers = async () => {
    try {
      const [tasksRes, membersRes] = await Promise.all([
        tasksService.getTasksByTeam(teamId),
        teamsService.getTeamMembers(teamId)
      ]);

      if (tasksRes.success) {
        setTasks(tasksRes.data.tasks);
      } else {
        showToast('Failed to load team tasks', 'error');
      }

      if (Array.isArray(membersRes)) {
        setMembers(membersRes);
      } else {
        showToast('Failed to load team members', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('Error loading team details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!teamId) return;
    fetchTasksAndMembers();
  }, [teamId]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!emailToAdd.trim()) return;
    setAddingMember(true);
    try {
      const res = await teamsService.addMember(teamId, emailToAdd);
      if (res.success) {
        showToast('Member added successfully!', 'success');
        setEmailToAdd('');
        // refresh member list
        const updatedMembers = await teamsService.getTeamMembers(teamId);
        if (Array.isArray(updatedMembers)) {
          setMembers(updatedMembers);
        }
      } else {
        showToast(res.message || 'Failed to add member', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error adding member', 'error');
    } finally {
      setAddingMember(false);
    }
  };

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
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left / Main Column: Tasks list */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Team Tasks
              </h1>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {tasks.length} Tasks
              </span>
            </div>

            {loading ? (
              <div className="flex items-center space-x-2 text-muted-foreground py-8">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Loading team details...</span>
              </div>
            ) : tasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/45 p-12 text-center">
                <p className="text-muted-foreground">No tasks assigned to this team yet.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {tasks.map((task) => (
                  <div key={task._id} className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm hover:border-border/80 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-foreground text-base leading-snug">{task.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{task.description || 'No description provided.'}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        task.priority === 'High' ? 'bg-destructive/10 text-destructive' :
                        task.priority === 'Medium' ? 'bg-warning/10 text-warning' :
                        'bg-blue-500/10 text-blue-500'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 mt-4 pt-3 text-xs text-muted-foreground">
                      <div>
                        Status: <span className="font-semibold text-foreground">{task.status}</span>
                      </div>
                      {task.dueDate && (
                        <div>
                          Due: <span className="font-semibold text-foreground">{new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Members panel */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="text-xl font-bold text-foreground mb-4 border-b border-border pb-3 flex items-center justify-between">
                <span>Team Members</span>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground font-semibold">
                  {members.length}
                </span>
              </h2>

              {/* Add Member form */}
              <form onSubmit={handleAddMember} className="mb-6">
                <label htmlFor="memberEmail" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Add Member by Email
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
                    <input
                      id="memberEmail"
                      type="email"
                      required
                      placeholder="user@example.com"
                      value={emailToAdd}
                      onChange={(e) => setEmailToAdd(e.target.value)}
                      className="block w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={addingMember}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm hover:bg-primary/95 focus:outline-none disabled:opacity-50"
                  >
                    {addingMember ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </form>

              {/* Members List */}
              {loading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : members.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No members in this team.</p>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => (
                    <div key={member._id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/35 border border-border/50">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary border border-border text-xs font-semibold text-foreground uppercase">
                          {member.name?.charAt(0) || 'U'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate leading-snug">{member.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold flex items-center gap-1 ${
                        member.role === 'Admin' ? 'bg-primary/10 text-primary border border-primary/20' :
                        member.role === 'ProjectManager' ? 'bg-warning/10 text-warning border border-warning/20' :
                        'bg-secondary text-muted-foreground border border-border'
                      }`}>
                        {member.role === 'ProjectManager' ? 'PM' : member.role === 'TeamMember' ? 'Staff' : member.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
