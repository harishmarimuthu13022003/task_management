// src/components/admin/TeamCard.tsx
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Users } from 'lucide-react';

export default function TeamCard({ team }) {
  return (
    <Card className="glass hover:shadow-lg transition-shadow duration-200 border border-border">
      <CardHeader className="flex flex-row items-center space-y-0 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Users className="h-5 w-5" />
        </div>
        <CardTitle className="ml-3 text-lg font-semibold text-foreground">{team.name}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-sm text-muted-foreground">{team.description || 'No description provided.'}</p>
      </CardContent>
    </Card>
  );
}
