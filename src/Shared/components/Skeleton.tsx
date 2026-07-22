import React from 'react';
import { cn } from '../lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * A highly customizable Skeleton loading placeholder component.
 * - Utilizes the CSS keyframe shimmer defined in index.css
 * - Automatically adapt to light/dark modes
 */
export function Skeleton({
  variant = 'rectangular',
  width,
  height,
  className,
  style,
  ...props
}: SkeletonProps) {
  const styles: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    ...style,
  };

  return (
    <div
      className={cn(
        "skeleton-auto shrink-0",
        variant === 'text' && "h-3.5 w-full rounded-md mb-2",
        variant === 'circular' && "rounded-full",
        variant === 'rounded' && "rounded-2xl",
        variant === 'rectangular' && "rounded-xl",
        className
      )}
      style={styles}
      {...props}
    />
  );
}
