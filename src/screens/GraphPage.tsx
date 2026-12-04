import React from 'react';
import { Network } from 'lucide-react';
import { CompanyKnowledgeGraph } from '../components/CompanyKnowledgeGraph';
import { useWorklore } from '../store/WorkloreContext';

export const GraphPage: React.FC = () => {
  const { activeProject, role } = useWorklore();

  return (
    <div className="stack-lg">
      <div className="notion-page-header">
        <div className="notion-title-row">
          <Network size={28} />
          <h1 className="notion-page-title">Knowledge Graph</h1>
        </div>
        <p className="notion-page-subtitle">
          {activeProject.name}: Interactive relationship map connecting Sources,
          Decisions, Tasks, Owners, Risks, and Outbox actions.
        </p>

        <div className="notion-props-strip">
          <span className="prop-chip">Click any node or edge for Side-Peek</span>
          <span className="prop-chip">
            Visibility: <strong>{role}</strong>
          </span>
        </div>
      </div>

      <CompanyKnowledgeGraph />
    </div>
  );
};
