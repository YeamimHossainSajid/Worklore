export type UserRole = 'Manager' | 'Member';

export type PrimaryTabId = 'command' | 'knowledge' | 'graph' | 'review' | 'people' | 'outbox';

// Track 1: Proposal State
export type ProposalState =
  'Draft' | 'Needs Clarification' | 'Awaiting Review' | 'Rejected' | 'Approved';

// Track 2: Execution / Outbox State
export type ExecutionState =
  'Pending' | 'Applied' | 'Failed' | 'Blocked' | 'Ready to Send' | 'Sent';

// Track 3: Decision Validity
export type DecisionValidity = 'Current' | 'Superseded' | 'Rejected History';

export type SourceVisibility = 'Project Members' | 'Manager / Restricted';

export type IngestionStatus = 'Ready' | 'Error' | 'Unsupported Scanned File';

export type UncertaintyFlag =
  | 'Missing Owner'
  | 'Ambiguous Date'
  | 'Uncertain Task Match'
  | 'Potential Legal Risk'
  | 'Source Removed';

export type DetectiveCategory =
  'FINANCIAL RISK' | 'LEGAL RISK' | 'DEADLINE DRIFT' | 'EXECUTION BLOCKER';

export interface Project {
  id: string;
  name: string;
  code: string;
  description: string;
  isSample: boolean;
}

export interface ProjectSource {
  id: string;
  projectId: string;
  title: string;
  locator: string;
  version: string;
  uploadedAt: string;
  uploadedBy: string;
  visibility: SourceVisibility;
  ingestionStatus: IngestionStatus;
  errorDetail?: string;
  kind: 'pdf' | 'markdown' | 'text' | 'transcript';
  content: string;
  removed?: boolean;
  removedAt?: string;
  meetingDate?: string;
  transcriptionOf?: string;
}

export interface TaskFields {
  title: string;
  description: string;
  owner: string | null;
  dueDate: string | null;
  status: 'Not Started' | 'In Progress' | 'Blocked' | 'Done';
}

export interface InternalTask {
  id: string;
  projectId: string;
  version: number;
  fields: TaskFields;
  lastUpdatedAt: string;
  approvingDecisionId: string | null;
  sourceId: string | null;
  restricted?: boolean;
  redacted?: boolean;
  pmSync: {
    tool: 'ClickUp' | 'Jira';
    externalId: string;
    status: 'Synced' | 'Pending' | 'Sync Failed' | 'Blocked';
    externalProgress: 'To Do' | 'In Progress' | 'In Review' | 'Done' | 'Blocked';
    lastSyncedAt: string;
    syncError?: string;
  };
}

export interface PmConnector {
  projectId?: string;
  id: string;
  tool: 'ClickUp' | 'Jira';
  tierLabel: string;
  workspaceName: string;
  connectionStatus: 'Connected · Free Tier API' | 'Simulated Sync' | 'Disconnected';
  webhookEvents: string[];
  lastSyncAt: string;
}

export type EmployeeImpactBadge =
  | 'High Delivery Impact'
  | 'Reliable Closer'
  | 'Needs Spec Clarity / Onboarding Support'
  | 'Compliance Follow-Up Required';

export interface EmployeeTimelineEvent {
  id: string;
  date: string;
  category: 'Onboarding' | 'Delivery' | 'Decision' | 'Detective';
  title: string;
  detail: string;
  refId?: string;
}

export interface EmployeeProfile {
  id: string;
  projectId: string;
  name: string;
  role: string;
  department: string;
  joinedAt: string;
  daysTenure: number;
  sampleHistoricalProfile?: {
    metrics: EmployeeProfile['metrics'];
    impactBadge: EmployeeImpactBadge;
    valueSummary: string;
    timeline: EmployeeTimelineEvent[];
  };
  impactBadge: EmployeeImpactBadge;
  metrics: {
    tasksCompleted: number;
    tasksAssigned: number;
    onTimeRatio: string;
    blockersResolved: number;
    complianceFlags: number;
  };
  valueSummary: string;
  timeline: EmployeeTimelineEvent[];
}

export type VisibleEmployeeProfile = Omit<EmployeeProfile, 'daysTenure' | 'impactBadge'>;

export interface Proposal {
  amendsId?: string;
  revisionHistory?: Array<{ revision: number; values: Partial<TaskFields>; timestamp: string }>;
  id: string;
  projectId: string;
  revision: number;
  sourceId: string;
  sourceLocator: string;
  citedPassage: string;
  priorEvidence?: {
    sourceId: string;
    locator: string;
    excerpt: string;
  };
  operation: 'create_task' | 'update_task';
  targetTaskId: string | null;
  targetTaskVersionAtProposal: number | null;
  currentApprovedValues: Partial<TaskFields> | null;
  proposedValues: Partial<TaskFields>;
  uncertaintyFlags: UncertaintyFlag[];
  proposalState: ProposalState;
  executionState: ExecutionState;
  validity: DecisionValidity;
  reviewerName?: string;
  reviewerRole?: UserRole;
  reviewedAt?: string;
  reviewNote?: string;
  executionError?: string;
  supersedesDecisionId?: string;
  supersededByDecisionId?: string;
  redacted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DetectiveAlert {
  id: string;
  projectId: string;
  category: DetectiveCategory;
  severity: 'High' | 'Medium';
  title: string;
  impact: string;
  sourceId: string;
  sourceLocator: string;
  citedLine: string;
  affectedOwner: string;
  linkedTaskId?: string;
  linkedProposalId?: string;
  linkedOutboxId?: string;
  restricted?: boolean;
  dismissed?: boolean;
  detectedAt: string;
}

export interface OutboxItem {
  employeeId?: string;
  employeeAction?: string;
  evidenceVersion?: string;
  stale?: boolean;
  sourceIds?: string[];
  taskVersion?: number;
  reviewedAt?: string;
  attempts?: Array<{ timestamp: string; outcome: 'Sent' | 'Failed' }>;
  id: string;
  projectId: string;
  kind: 'Email' | 'Reminder';
  recipient: string;
  recipientRole: string;
  subject: string;
  body: string;
  citations: string[];
  linkedTaskId?: string;
  linkedAlertId?: string;
  state: 'Draft' | 'Ready to Send' | 'Sent' | 'Failed';
  sentAt?: string;
  errorDetail?: string;
  restricted?: boolean;
}

export interface ActivityTrace {
  id: string;
  projectId: string;
  label: string;
  sourceRef: string;
  proposalRef: string;
  reviewerRef: string;
  outcomeRef: string;
  proposalState: ProposalState;
  executionState: ExecutionState;
  validity: DecisionValidity;
  timestamp: string;
  restricted?: boolean;
  redacted?: boolean;
}

export interface ScopedAnswer {
  sourceIds?: string[];
  role?: UserRole;
  id: string;
  question: string;
  timestamp: string;
  status: 'Answered' | 'Insufficient Evidence' | 'Restricted Access';
  answer: string;
  citations: Array<{
    label: string;
    tab: PrimaryTabId;
    id?: string;
    projectId?: string;
    kind?: 'source' | 'proposal' | 'task' | 'alert' | 'outbox' | 'person' | 'trace';
    locator?: string;
  }>;
}
