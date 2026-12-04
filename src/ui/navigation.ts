import { useEffect, useState } from 'react';
import type { PrimaryTabId } from '../types';
import type { Destination, RecordKind } from '../domain/model';

const tabs: PrimaryTabId[] = ['command', 'knowledge', 'review', 'graph', 'people', 'outbox'];
const kinds: RecordKind[] = ['source', 'proposal', 'task', 'alert', 'outbox', 'person', 'trace'];
export const recordTab: Record<RecordKind, PrimaryTabId> = {
  source: 'knowledge',
  proposal: 'review',
  task: 'review',
  alert: 'command',
  outbox: 'outbox',
  person: 'people',
  trace: 'outbox',
};
function readRoute() {
  const params = new URLSearchParams(window.location.hash.split('?')[1]);
  const projectId = params.get('project') === 'proj-beta' ? 'proj-beta' : 'proj-alpha';
  const tab = params.get('tab') as PrimaryTabId;
  const kind = params.get('kind') as RecordKind;
  const id = params.get('id');
  return {
    workspace: window.location.hash.startsWith('#/workspace'),
    projectId,
    tab: tabs.includes(tab) ? tab : ('command' as PrimaryTabId),
    record:
      id && kinds.includes(kind)
        ? ({ projectId, kind, id, locator: params.get('locator') ?? undefined } as Destination)
        : null,
  };
}
export function useNavigation() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.workspace, route.projectId, route.tab]);
  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener('hashchange', update);
    window.addEventListener('popstate', update);
    return () => {
      window.removeEventListener('hashchange', update);
      window.removeEventListener('popstate', update);
    };
  }, []);
  const navigate = (projectId: string, tab: PrimaryTabId, record?: Destination) => {
    const params = new URLSearchParams({ project: projectId, tab });
    if (record) {
      params.set('kind', record.kind);
      params.set('id', record.id);
      if (record.locator) params.set('locator', record.locator);
    }
    const hash = `#/workspace?${params}`;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    setRoute(readRoute());
  };
  return {
    ...route,
    navigate,
    openRecord: (record: Destination) => navigate(record.projectId, recordTab[record.kind], record),
    closeRecord: () => navigate(route.projectId, route.tab),
    home: () => {
      window.history.pushState(null, '', '#/');
      setRoute(readRoute());
    },
  };
}
