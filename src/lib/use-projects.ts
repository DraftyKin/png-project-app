import { useState } from 'react';

import { supabase } from './supabase';
import type { Project } from './types';
import { must, useLoad } from './use-load';

// Active projects plus the one the user has picked (defaults to the first).
export function useProjects(initial?: string | null) {
  const { data: projects, error } = useLoad<Project[]>(async () => must(await supabase.from('projects').select('*').eq('status', 'active').order('created_at', { ascending: false })) as Project[], []);
  const [picked, setPicked] = useState<string | null>(initial ?? null);
  const projectId = picked && projects.some((p) => p.id === picked) ? picked : projects[0]?.id ?? null;
  return { projects, projectId, setProjectId: setPicked, project: projects.find((p) => p.id === projectId) ?? null, error };
}
