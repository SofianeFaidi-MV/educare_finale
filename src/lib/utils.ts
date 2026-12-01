/**
 * Fournit une fonction utilitaire pour fusionner et optimiser les classes CSS.
 * Combine les classes conditionnelles avec clsx et résout les conflits Tailwind CSS.
 */

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
