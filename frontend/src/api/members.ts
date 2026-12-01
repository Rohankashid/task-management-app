import { TeamMemberSummary, TeamMemberWithStats } from '../types';
import { apiRequest } from './client';

export async function fetchMembers(signal?: AbortSignal): Promise<TeamMemberWithStats[]> {
  const res = await apiRequest<{ data: TeamMemberWithStats[] }>('/members', { signal });
  return res.data;
}

export async function createMember(payload: {
  name: string;
  email: string;
  role: string;
}): Promise<TeamMemberSummary> {
  const res = await apiRequest<{ data: TeamMemberSummary }>('/members', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}
