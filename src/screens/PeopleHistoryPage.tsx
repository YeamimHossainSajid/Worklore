import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  Lock,
  Mail,
  Users,
  X,
} from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { EmployeeImpactBadge } from '../types';

const impactClass = (badge: EmployeeImpactBadge) => {
  if (badge === 'High Delivery Impact' || badge === 'Reliable Closer') {
    return 'badge-ok';
  }
  if (badge === 'Compliance Follow-Up Required') return 'badge-err';
  return 'badge-warn';
};

export const PeopleHistoryPage: React.FC = () => {
  const { activeProject, role, employees, draftEmployeeOutbox } = useWorklore();
  const [peekEmployeeId, setPeekEmployeeId] = useState<string | null>(null);

  const peekEmployee =
    employees.find((e) => e.id === peekEmployeeId) ?? null;

  return (
    <div className="stack-lg">
      {/* Notion Page Header */}
      <div className="notion-page-header">
        <div className="notion-title-row">
          <Users size={28} />
          <h1 className="notion-page-title">People &amp; History</h1>
        </div>
        <p className="notion-page-subtitle">
          {activeProject.name}: Day-1-to-Date lifecycle ledger and evidence-based
          contribution assessment.
        </p>

        <div className="notion-props-strip">
          <span className="prop-chip">
            <strong className="mono">{employees.length}</strong> Team Members
          </span>
          <span className="prop-chip">
            Decision Support Only (Requires Manager Review)
          </span>
          <span className="prop-chip">
            Access: <strong>{role}</strong>
          </span>
        </div>
      </div>

      {role === 'Member' && (
        <div className="callout callout-purple">
          <span className="callout-icon">
            <Lock size={17} />
          </span>
          <div style={{ fontSize: 13.5 }}>
            <strong>Restricted Access (Member View):</strong> Full performance
            assessments and financial/compliance flags are restricted to{' '}
            <strong>Manager</strong> view. Public task summaries remain visible.
          </div>
        </div>
      )}

      {/* Employee Lifecycle Database Table */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">
            Employee Lifecycle &amp; Value Ledger (Day 1 to Present)
          </h2>
          <span className="badge badge-muted">Sample / Simulated</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Joined (Tenure)</th>
                <th>Delivery (On-Time)</th>
                <th>Compliance Flags</th>
                <th>Evidence-Based Assessment</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const isRestrictedForMember =
                  role === 'Member' && emp.metrics.complianceFlags > 0;
                return (
                  <tr
                    key={emp.id}
                    className="clickable-row"
                    onClick={() => setPeekEmployeeId(emp.id)}
                  >
                    <td>
                      <div style={{ fontWeight: 600 }}>{emp.name}</div>
                      <div
                        style={{ fontSize: 12.5, color: 'var(--text-muted)' }}
                      >
                        {emp.role} · {emp.department}
                      </div>
                    </td>
                    <td>
                      <div className="mono">{emp.joinedAt}</div>
                      <div
                        className="mono"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Day {emp.daysTenure}
                      </div>
                    </td>
                    <td className="mono">
                      {emp.metrics.tasksCompleted}/{emp.metrics.tasksAssigned}{' '}
                      ({emp.metrics.onTimeRatio})
                    </td>
                    <td>
                      {isRestrictedForMember ? (
                        <span className="badge badge-priv">
                          <Lock size={11} /> RESTRICTED
                        </span>
                      ) : emp.metrics.complianceFlags > 0 ? (
                        <span className="badge badge-err">
                          <AlertTriangle size={11} />{' '}
                          {emp.metrics.complianceFlags} FLAG
                        </span>
                      ) : (
                        <span className="badge badge-ok">CLEAN</span>
                      )}
                    </td>
                    <td>
                      {isRestrictedForMember ? (
                        <span className="badge badge-priv">
                          RESTRICTED ACCESS
                        </span>
                      ) : (
                        <span
                          className={`badge ${impactClass(emp.impactBadge)}`}
                        >
                          {emp.impactBadge}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notion Right Side-Peek Drawer: Full Day-1-to-Date Timeline & Value Brief */}
      {peekEmployee && (
        <div className="peek-backdrop" onClick={() => setPeekEmployeeId(null)}>
          <div className="peek-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className="mono" style={{ color: 'var(--text-muted)' }}>
                {peekEmployee.id} · Joined {peekEmployee.joinedAt} (Day{' '}
                {peekEmployee.daysTenure})
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPeekEmployeeId(null)}
              >
                <X size={14} />
              </button>
            </div>

            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: 22 }}>
                {peekEmployee.name}
              </h2>
              <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                {peekEmployee.role} · {peekEmployee.department}
              </div>
            </div>

            {role === 'Member' && peekEmployee.metrics.complianceFlags > 0 ? (
              <div className="callout callout-purple">
                <span className="callout-icon">
                  <Lock size={17} />
                </span>
                <div style={{ fontSize: 13 }}>
                  <strong>Restricted Access:</strong> Detailed compliance and
                  performance history for this profile is restricted to{' '}
                  <strong>Manager</strong> view.
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span
                    className={`badge ${impactClass(peekEmployee.impactBadge)}`}
                  >
                    {peekEmployee.impactBadge}
                  </span>
                  <span className="badge badge-muted">
                    Decision Support Only (Manager Review)
                  </span>
                </div>

                {/* Derived Metrics Strip */}
                <div className="grid-2">
                  <div className="callout" style={{ padding: '10px 12px' }}>
                    <div>
                      <div
                        className="mono"
                        style={{ color: 'var(--text-muted)', fontSize: 11 }}
                      >
                        TASKS COMPLETED
                      </div>
                      <strong className="mono" style={{ fontSize: 16 }}>
                        {peekEmployee.metrics.tasksCompleted} /{' '}
                        {peekEmployee.metrics.tasksAssigned} (
                        {peekEmployee.metrics.onTimeRatio})
                      </strong>
                    </div>
                  </div>
                  <div className="callout" style={{ padding: '10px 12px' }}>
                    <div>
                      <div
                        className="mono"
                        style={{ color: 'var(--text-muted)', fontSize: 11 }}
                      >
                        BLOCKERS RESOLVED
                      </div>
                      <strong className="mono" style={{ fontSize: 16 }}>
                        {peekEmployee.metrics.blockersResolved}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="callout callout-blue">
                  <div style={{ fontSize: 13 }}>{peekEmployee.valueSummary}</div>
                </div>

                {/* Day-1-to-Date Chronological Timeline */}
                <div className="stack-sm">
                  <strong style={{ fontSize: 13.5 }}>
                    Day-1-to-Date Timeline
                  </strong>
                  {peekEmployee.timeline.map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        border: '1px solid var(--border-hairline)',
                        borderRadius: 6,
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <span className="badge badge-muted">{ev.category}</span>
                        <span
                          className="mono"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {ev.date}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                        {ev.title}
                      </div>
                      <div
                        style={{
                          fontSize: 12.5,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {ev.detail}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Manager Outbox Actions */}
                <div
                  style={{
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-hairline)',
                  }}
                  className="stack-sm"
                >
                  <strong style={{ fontSize: 13 }}>
                    Manager Follow-Up Actions (Outbox)
                  </strong>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {peekEmployee.impactBadge === 'High Delivery Impact' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={role !== 'Manager'}
                        onClick={() =>
                          draftEmployeeOutbox(
                            peekEmployee.id,
                            'Commendation Email'
                          )
                        }
                      >
                        <Award size={13} /> Draft Commendation Email
                      </button>
                    )}
                    {peekEmployee.impactBadge ===
                      'Compliance Follow-Up Required' && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={role !== 'Manager'}
                        onClick={() =>
                          draftEmployeeOutbox(
                            peekEmployee.id,
                            'Reconciliation Email'
                          )
                        }
                      >
                        <Mail size={13} /> Draft Reconciliation Email
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={role !== 'Manager'}
                      onClick={() =>
                        draftEmployeeOutbox(
                          peekEmployee.id,
                          '1-on-1 Check-In Invite'
                        )
                      }
                    >
                      <Calendar size={13} /> 1-on-1 Check-In Invite
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={role !== 'Manager'}
                      onClick={() =>
                        draftEmployeeOutbox(
                          peekEmployee.id,
                          'Task Load Rebalance'
                        )
                      }
                    >
                      Task Load Rebalance
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
