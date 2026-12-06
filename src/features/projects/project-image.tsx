import type { ProjectMeta } from '@/content/schema';
import { asset } from '@/lib/paths';
import { cn } from '@/lib/cn';

interface ProjectImageProps {
  image: NonNullable<ProjectMeta['image']>;
  className?: string;
  priority?: boolean;
}

export function ProjectImage({ image, className, priority = false }: ProjectImageProps) {
  return (
    <img
      src={asset(image.src)}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      className={cn(
        'h-auto w-full rounded-md border border-border bg-surface-elevated object-cover',
        className,
      )}
    />
  );
}
