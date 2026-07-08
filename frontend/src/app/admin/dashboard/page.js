// src/app/admin/dashboard/page.js
'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import Navbar from '../../components/layout/Navbar';
import teamsService from '../../services/teams.service';
import Link from 'next/link';
import { Loader2, Edit, Trash2, Filter, SortAsc } from 'lucide-react';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(''); // simple name filter
  const [sortAsc, setSortAsc] = useState(true);

  // derived stats
  const totalTeams = teams.length;
  const totalMembers = teams.reduce((acc, t) => acc + (t.members?.length || t.memberCount || 0), 0);

  useEffect(() => {
    if (user?.role !== 'Admin') return;
    const fetchTeams = async () => {
      try {
        const res = await teamsService.getTeams();
        if (res.success) {
          setTeams(res.data.teams);
        } else {
          showToast('Failed to load teams', 'error');
        }
      } catch (e) {
        console.error(e);
        showToast('Error loading teams', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, [user]);

  // simple client‑side filter & sort
  const filteredTeams = teams
    .filter((t) => t.name?.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => {
      if (!a.name || !b.name) return 0;
      return sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    });

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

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
        {/* Header */}
        <section className="mb-8">
          <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-foreground">
            Welcome back, Admin
          </h1>
          <p className="text-muted-foreground">
            Here is an overview of your current tasks and actions.
          </p>
        </section>

        {/* Overview cards */}
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Total Teams</p>
            <p className="mt-1 text-2xl font-bold">{totalTeams}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Total Members</p>
            <p className="mt-1 text-2xl font-bold">{totalMembers}</p>
          </div>
          {/* Placeholder for future stats */}
          <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm opacity-60">
            <p className="text-sm font-medium text-muted-foreground">Pending Items</p>
            <p className="mt-1 text-2xl font-bold">0</p>
          </div>
        </section>

        {/* Filter & Sort Controls */}
        <section className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Filter by team name"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded border border-border bg-background px-2 py-1 text-sm focus:outline-none"
            />
          </div>
          <button
            onClick={() => setSortAsc(!sortAsc)}
            className="flex items-center gap-1 rounded bg-muted px-3 py-1.5 text-sm hover:bg-muted/80"
          >
            <SortAsc className="h-4 w-4" />
            {sortAsc ? 'A‑Z' : 'Z‑A'}
          </button>
        </section>

        {/* Teams Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 w-full rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((team) => (
              <div key={team._id} className="relative rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                {/* Edit / Delete actions */}
                <div className="absolute right-2 top-2 flex gap-1">
                  <button
                    title="Edit team"
                    className="rounded-full bg-muted p-1 hover:bg-muted/80"
                    // onClick handler placeholder – implement edit modal later
                  >
                    <Edit className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <button
                    title="Delete team"
                    className="rounded-full bg-muted p-1 hover:bg-muted/80"
                    // onClick handler placeholder – implement delete confirmation later
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
                <Link href={`/admin/team/${team._id}/tasks`}> {/* navigate to tasks view */}
                  <div className="p-4">
                    <h2 className="mb-2 text-lg font-semibold text-foreground">{team.name}</h2>
                    <p className="text-sm text-muted-foreground line-clamp-2">{team.description || 'No description provided.'}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Members: {team.members?.length || team.memberCount || 0}
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
