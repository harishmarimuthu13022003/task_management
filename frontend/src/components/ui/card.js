// UI Card component (shadcn/ui style)
// Provides Card, CardHeader, CardTitle, CardContent components used throughout the app.
// No external dependencies beyond React.

import React from 'react';

// Utility to merge class names (simple fallback if a cn helper is not present).
function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Card – container with rounded border and subtle background.
 */
export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card text-card-foreground shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * CardHeader – typically contains title and optional subtitle.
 */
export function CardHeader({ className = '', children, ...props }) {
  return (
    <div
      className={cn('flex flex-col space-y-1.5 p-6', className)}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * CardTitle – primary heading inside a CardHeader.
 */
export function CardTitle({ className = '', children, ...props }) {
  return (
    <h3
      className={cn('font-semibold leading-none tracking-tight', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

/**
 * CardContent – main content area of the card.
 */
export function CardContent({ className = '', children, ...props }) {
  return (
    <div
      className={cn('p-6 pt-0', className)}
      {...props}
    >
      {children}
    </div>
  );
}

// Export as a default object for convenience (optional).
export default {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
};
