import { createContext } from 'react';
import type { WorkloreContextValue } from './WorkloreContext';

// Keep identity separate from the provider module so React Fast Refresh can
// replace hooks/components without orphaning consumers of the existing context.
export const WorkloreContext = createContext<WorkloreContextValue | null>(null);
