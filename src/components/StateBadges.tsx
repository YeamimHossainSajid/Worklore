import React from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  EyeOff,
  FileWarning,
  History,
  Lock,
  Send,
  XCircle,
} from 'lucide-react';
import {
  DecisionValidity,
  DetectiveCategory,
  ExecutionState,
  IngestionStatus,
  ProposalState,
  SourceVisibility,
  UncertaintyFlag,
} from '../types';

export const ProposalBadge: React.FC<{ state: ProposalState }> = ({ state }) => {
  switch (state) {
    case 'Approved':
      return (
        <span className="badge badge-ok">
          <CheckCircle2 size={12} /> APPROVED
        </span>
      );
    case 'Awaiting Review':
      return (
        <span className="badge badge-warn">
          <Clock size={12} /> PENDING REVIEW
        </span>
      );
    case 'Needs Clarification':
      return (
        <span className="badge badge-warn">
          <AlertTriangle size={12} /> NEEDS CLARIFICATION
        </span>
      );
    case 'Rejected':
      return (
        <span className="badge badge-err">
          <XCircle size={12} /> REJECTED
        </span>
      );
    case 'Draft':
    default:
      return (
        <span className="badge badge-muted">
          <Clock size={12} /> DRAFT
        </span>
      );
  }
};

export const ExecutionBadge: React.FC<{ state: ExecutionState | 'Draft' }> = ({
  state,
}) => {
  switch (state) {
    case 'Draft':
      return (
        <span className="badge badge-muted">
          <Clock size={12} /> DRAFT
        </span>
      );
    case 'Applied':
      return (
        <span className="badge badge-ok">
          <CheckCircle2 size={12} /> APPLIED
        </span>
      );
    case 'Sent':
      return (
        <span className="badge badge-ok">
          <Send size={12} /> SENT
        </span>
      );
    case 'Ready to Send':
      return (
        <span className="badge badge-warn">
          <Send size={12} /> READY TO SEND
        </span>
      );
    case 'Pending':
      return (
        <span className="badge badge-warn">
          <Clock size={12} /> PENDING
        </span>
      );
    case 'Failed':
      return (
        <span className="badge badge-err">
          <XCircle size={12} /> FAILED
        </span>
      );
    case 'Blocked':
    default:
      return (
        <span className="badge badge-muted">
          <Ban size={12} /> BLOCKED
        </span>
      );
  }
};

export const ValidityBadge: React.FC<{ validity: DecisionValidity }> = ({
  validity,
}) => {
  switch (validity) {
    case 'Current':
      return (
        <span className="badge badge-ok">
          <CheckCircle2 size={12} /> CURRENT
        </span>
      );
    case 'Superseded':
      return (
        <span className="badge badge-muted">
          <History size={12} /> SUPERSEDED
        </span>
      );
    case 'Rejected History':
    default:
      return (
        <span className="badge badge-muted">
          <XCircle size={12} /> REJECTED HISTORY
        </span>
      );
  }
};

export const ThreeTrackBadges: React.FC<{
  proposalState: ProposalState;
  executionState: ExecutionState;
  validity: DecisionValidity;
  redacted?: boolean;
}> = ({ proposalState, executionState, validity, redacted }) => (
  <div className="tracks-row">
    <span className="track-chip">
      <span>Proposal:</span>
      <ProposalBadge state={proposalState} />
    </span>
    <span className="track-chip">
      <span>Execution:</span>
      <ExecutionBadge state={executionState} />
    </span>
    <span className="track-chip">
      <span>Validity:</span>
      <ValidityBadge validity={validity} />
    </span>
    {redacted && (
      <span className="badge badge-err">
        <EyeOff size={12} /> REDACTED
      </span>
    )}
  </div>
);

export const UncertaintyBadge: React.FC<{ flag: UncertaintyFlag }> = ({
  flag,
}) => (
  <span className="badge badge-warn">
    <AlertTriangle size={12} /> {flag.toUpperCase()}
  </span>
);

export const DetectiveBadge: React.FC<{ category: DetectiveCategory }> = ({
  category,
}) => (
  <span
    className={`badge ${
      category === 'FINANCIAL RISK' || category === 'LEGAL RISK'
        ? 'badge-err'
        : 'badge-warn'
    }`}
  >
    <AlertTriangle size={12} /> {category}
  </span>
);

export const VisibilityBadge: React.FC<{ visibility: SourceVisibility }> = ({
  visibility,
}) =>
  visibility === 'Manager / Restricted' ? (
    <span className="badge badge-priv">
      <Lock size={12} /> MANAGER / RESTRICTED
    </span>
  ) : (
    <span className="badge badge-muted">PROJECT MEMBERS</span>
  );

export const IngestionBadge: React.FC<{ status: IngestionStatus }> = ({
  status,
}) =>
  status === 'Ready' ? (
    <span className="badge badge-ok">
      <CheckCircle2 size={12} /> READY
    </span>
  ) : (
    <span className="badge badge-err">
      <FileWarning size={12} /> {status.toUpperCase()}
    </span>
  );
