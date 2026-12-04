import type { ReactNode } from 'react';
import { activityLabel, activityStatus } from './harness-activity';
import type { ActivityRecord } from './activity-contract.ts';
import type { TurnActivityPageState } from './use-turn-activity-pages';
import TurnWorkSummary from './TurnWorkSummary';

/** Presents saved turn activity while the application owns paging and live work. */
export function TurnActivitySheet({
  activities,
  liveWork,
  active,
  pageState,
  hasMore,
  onLoadMore,
  onClose,
}: {
  activities: readonly ActivityRecord[];
  liveWork?: ReactNode;
  active: boolean;
  pageState: TurnActivityPageState;
  hasMore: boolean;
  onLoadMore: () => void;
  onClose: () => void;
}) {
  return <div className="source-preview">
    {liveWork}
    <TurnWorkSummary activities={activities} />
    {pageState === 'loading' && <div role="status">Loading activity…</div>}
    {pageState === 'error' && <div role="alert">Activity unavailable</div>}
    {activities.map(activity => <details className="activity-entry" key={activity.id}>
      <summary>{activityLabel(activity.tool)} · {activityStatus(activity, active)}</summary>
      <div className="source-revision">{new Date(activity.startedAt).toLocaleString()}</div>
      <details className="activity-technical-details">
        <summary>Technical details</summary>
        <div className="source-revision">Input</div>
        <pre className="activity-data">{JSON.stringify(activity.input, null, 2)}</pre>
        {activity.output !== undefined && <>
          <div className="source-revision">Result</div>
          <pre className="activity-data">{JSON.stringify(activity.output, null, 2)}</pre>
        </>}
      </details>
      {activity.error && <div className="file-body">{activity.error.message}</div>}
    </details>)}
    {hasMore && <button className="quiet-button" disabled={pageState === 'loading'} onClick={onLoadMore}>More activity</button>}
    <div className="action-row"><button className="quiet-button" onClick={onClose}>Close</button></div>
  </div>;
}
