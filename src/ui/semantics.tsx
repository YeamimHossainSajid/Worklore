import { Blocks, Code2, Cpu, Wallet } from 'lucide-react';

export type StatusTone = 'good' | 'progress' | 'warn' | 'danger' | 'neutral' | 'teal';

// Explicit labels avoid treating a historical rejection as a current failure,
// or a message that is ready to send as one already sent.
const statusTones: Record<string, StatusTone> = {
  Done: 'good',
  Approved: 'good',
  Applied: 'good',
  Sent: 'good',
  Ready: 'good',
  Synced: 'good',
  'In Progress': 'progress',
  'Not Started': 'warn',
  'To Do': 'warn',
  Pending: 'warn',
  Draft: 'warn',
  'Awaiting Review': 'warn',
  'Needs Clarification': 'warn',
  'In Review': 'warn',
  'Ready to Send': 'warn',
  Medium: 'warn',
  Outdated: 'warn',
  'Outdated draft': 'warn',
  'Insufficient Evidence': 'warn',
  'Unsupported Scanned File': 'warn',
  'Needs transcription': 'warn',
  Failed: 'danger',
  'Failed update': 'danger',
  'Sync Failed': 'danger',
  Blocked: 'danger',
  High: 'danger',
  Error: 'danger',
  Removed: 'danger',
  Answered: 'teal',
};

export function statusTone(label: string): StatusTone {
  return statusTones[label] ?? 'neutral';
}

export function DepartmentLabel({ department }: { department: string }) {
  const style = {
    'Platform Engineering': { tone: 'platform', Icon: Cpu },
    'Operations & Finance': { tone: 'finance', Icon: Wallet },
    'Product Engineering': { tone: 'product', Icon: Code2 },
  }[department] ?? { tone: 'general', Icon: Blocks };
  return (
    <span className={`department-label department-${style.tone}`}>
      <style.Icon size={14} aria-hidden="true" />
      {department}
    </span>
  );
}
