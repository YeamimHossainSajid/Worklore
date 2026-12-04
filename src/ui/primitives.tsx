import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, Check, Clock3, CircleAlert, X, Minus } from 'lucide-react';
import { AppSelect } from './Select';
import { OwnerInput } from './OwnerInput';
import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  useRef,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { useWorklore } from '../store/WorkloreContext';
import type { RecordKind } from '../domain/model';

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className = '',
  initialFocus,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  initialFocus?: RefObject<HTMLElement | null>;
}) {
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content
          className={`modal ${className}`}
          {...(!description ? { 'aria-describedby': undefined } : {})}
          onEscapeKeyDown={(event) => {
            // Radix observes Escape in capture phase, before an inline popup can close itself.
            if ((event.target as HTMLElement)?.closest('[data-escape-owner="true"]'))
              event.preventDefault();
          }}
          onOpenAutoFocus={(event) => {
            opener.current = document.activeElement as HTMLElement;
            if (initialFocus?.current) {
              event.preventDefault();
              initialFocus.current.focus();
            }
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (opener.current?.isConnected) opener.current.focus();
            else document.getElementById('main-content')?.focus();
          }}
        >
          <header className="modal-header">
            <div>
              <Dialog.Title>{title}</Dialog.Title>
              {description && <Dialog.Description>{description}</Dialog.Description>}
            </div>
            <Dialog.Close className="icon-button" aria-label="Close dialog">
              <X size={20} />
            </Dialog.Close>
          </header>
          <div className="modal-content">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Badge({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: 'good' | 'warn' | 'danger' | 'neutral' | 'teal';
}) {
  const inferred =
    tone ??
    (/Applied|Approved|Done|Sent|Ready$|Synced/.test(String(children))
      ? 'good'
      : /Failed|Blocked|Rejected|High|Removed/.test(String(children))
        ? 'danger'
        : /Clarification|Review|Pending|Draft|Medium/.test(String(children))
          ? 'warn'
          : 'neutral');
  return (
    <span className={`badge badge-${inferred}`}>
      {inferred === 'good' ? (
        <Check size={14} aria-hidden="true" />
      ) : inferred === 'danger' ? (
        <CircleAlert size={14} aria-hidden="true" />
      ) : inferred === 'warn' ? (
        <Clock3 size={14} aria-hidden="true" />
      ) : (
        <Minus size={12} aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
export function PageHead({
  eyebrow,
  title,
  text,
  action,
}: {
  eyebrow: string;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-description">{text}</p>
      </div>
      {action && <div className="page-action">{action}</div>}
    </header>
  );
}
export function Empty({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
export function RecordLink({
  id,
  kind,
  children,
  locator,
  className = 'text-link',
}: {
  id: string;
  kind: RecordKind;
  children?: ReactNode;
  locator?: string;
  className?: string;
}) {
  const { navigation, activeProjectId } = useWorklore();
  return (
    <button
      type="button"
      className={className}
      onClick={() => navigation.openRecord({ projectId: activeProjectId, id, kind, locator })}
    >
      {children ?? id}
      <ArrowRight size={14} aria-hidden="true" />
    </button>
  );
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {Children.map(children, (child) =>
        isValidElement(child) &&
        ((typeof child.type === 'string' && ['input', 'select', 'textarea'].includes(child.type)) ||
          child.type === AppSelect ||
          child.type === OwnerInput)
          ? cloneElement(child as ReactElement<{ id?: string; 'aria-describedby'?: string }>, {
              id,
              'aria-describedby': hint ? `${id}-hint` : undefined,
            })
          : child,
      )}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}
export const dateLabel = (date?: string | null) =>
  date
    ? new Date(date.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Dhaka',
      })
    : 'Not set';
