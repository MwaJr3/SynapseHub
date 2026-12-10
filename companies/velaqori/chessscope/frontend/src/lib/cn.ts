// Shared UI kit (shared/ui-kit): class-name helper used by the copied components (same contract as upstream `cn`).
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
