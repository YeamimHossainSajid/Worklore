import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  GitPullRequest,
  Moon,
  ShieldCheck,
  Sun,
  Waypoints,
} from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { Badge } from '../ui/primitives';

export function LandingPage() {
  const { navigation, setRole, theme, toggleTheme } = useWorklore();
  const enter = () => {
    setRole('Manager');
    navigation.navigate('proj-alpha', 'command');
  };
  return (
    <div className="landing">
      <header className="landing-nav">
        <a className="brand" href="#/">
          <span className="brand-mark">
            w<span>•</span>
          </span>
          worklore<span className="brand-tag">WORK, WITH CONTEXT.</span>
        </a>
        <div className="row">
          <a href="#how-it-works" className="landing-anchor">
            How it works
          </a>
          <button
            className="icon-button"
            aria-label={theme === 'light' ? 'Use dark theme' : 'Use light theme'}
            title={theme === 'light' ? 'Use dark theme' : 'Use light theme'}
            onClick={toggleTheme}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button className="button secondary" onClick={enter}>
            Open demo <ArrowUpRight size={16} />
          </button>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="live-dot" /> COMPANY KNOWLEDGE, PUT TO WORK
            </p>
            <h1>
              Work moves.
              <br />
              Keep the <em>why.</em>
            </h1>
            <p className="hero-description">
              Turn scattered conversations into decisions your team can trust. Keep the evidence,
              the approval, and the next action connected.
            </p>
            <div className="row wrap">
              <button className="button primary large" onClick={enter}>
                Enter Workspace <ArrowRight size={18} />
              </button>
              <a className="text-link" href="#how-it-works">
                See the workflow <ArrowRight size={16} />
              </a>
            </div>
            <p className="hero-footnote">
              Interactive frontend demo · Sample company data · No account required
            </p>
            <div className="hero-principles">
              <span>
                <FileText size={16} /> Every change has a source
              </span>
              <span>
                <ShieldCheck size={16} /> You stay in control
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="artifact-top">
              <span className="eyebrow">THE LIFE OF A DECISION</span>
              <span className="tiny">PROJECT ALPHA / DEMO</span>
            </div>
            <div className="paper-note">
              <span className="step-number">01</span>
              <div>
                <span className="tiny">MEETING TRANSCRIPT · DEC 03</span>
                <p>“Two more checks. Let’s move the deadline to December 20.”</p>
                <span className="tiny">Nadia Rahman · Compliance audit</span>
              </div>
            </div>
            <div className="connector-line" />
            <div className="decision-preview">
              <div className="row between">
                <span className="eyebrow">PROPOSED CHANGE</span>
                <Badge>Awaiting Review</Badge>
              </div>
              <h3>Q4 compliance checklist</h3>
              <div className="hero-diff">
                <div>
                  <span className="tiny">APPROVED</span>
                  <strong>Dec 18</strong>
                </div>
                <ArrowRight size={24} />
                <div>
                  <span className="tiny">PROPOSED</span>
                  <strong>Dec 20</strong>
                </div>
              </div>
              <div className="row between decision-footer">
                <span className="tiny">Source linked. Owner unchanged.</span>
                <ShieldCheck size={21} />
              </div>
            </div>
            <div className="connector-line" />
            <div className="outcome-preview">
              <span className="icon-tile">
                <GitPullRequest size={20} />
              </span>
              <div>
                <strong>A deliberate next step.</strong>
                <p>Review first. Update the task. Keep the history.</p>
              </div>
            </div>
            <div className="artifact-foot">
              <Waypoints size={16} /> One thread from conversation to commitment.
            </div>
          </div>
        </section>
        <section id="how-it-works" className="landing-workflow">
          <div>
            <p className="eyebrow">LESS CHASING. MORE CLARITY.</p>
            <h2>
              A shared memory.
              <br />A clear next move.
            </h2>
          </div>
          <ol>
            <li>
              <span>01</span>
              <div>
                <h3>Bring the evidence</h3>
                <p>
                  Add documents and meeting notes. Keep source text available beside every proposed
                  change.
                </p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Decide with context</h3>
                <p>
                  Compare approved and proposed values, resolve ambiguity, and record a human
                  decision.
                </p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Follow through</h3>
                <p>
                  Track tasks, surface risks, prepare follow-ups, and revisit why a decision was
                  made.
                </p>
              </div>
            </li>
          </ol>
        </section>
        <section className="landing-note">
          <ShieldCheck size={24} />
          <div>
            <h3>Designed for company control. Demonstrated honestly.</h3>
            <p>
              This mockup runs in your browser. AI responses, email delivery, permissions and Jira /
              ClickUp connections are simulations. Private deployment, real authentication and model
              integrations belong to the later build phase.
            </p>
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <span className="brand small">
          worklore<span className="teal">•</span>
        </span>
        <span>AetherMind 2026 · Industry track · Frontend prototype</span>
        <span>Evidence → Decision → Action</span>
      </footer>
    </div>
  );
}
