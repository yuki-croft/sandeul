import { api, useApi } from '../lib/api'
import { timeAgo } from '../lib/format'
import { navigate } from '../lib/router'
import type { Notification } from '../lib/types'
import { Icon } from '../ui/icons'
import { ErrorState, Loading, Screen, State } from '../ui/kit'

export function Notifications() {
  const { data, error, reload, mutate } = useApi<Notification[]>('/notifications')
  const unread = data?.filter((n) => !n.read).length ?? 0
  return (
    <Screen
      title="알림"
      subtitle={unread ? `읽지 않은 알림 ${unread}개` : '모든 알림을 읽었어요'}
      compact
      narrow
      actions={unread > 0 && (
        <button className="btn btn-text btn-sm" onClick={async () => { await api('/notifications/read-all', { method: 'POST' }); mutate(data!.map((n) => ({ ...n, read: true }))) }}>모두 읽음</button>
      )}
    >
      {error && <ErrorState error={error} retry={reload} />}
      {!data && !error && <Loading />}
      {data && data.length === 0 && <State icon="bell" title="아직 알림이 없어요">내 글에 댓글이 달리거나 문의에 답변이 오면 알려 드려요.</State>}
      {data && data.length > 0 && (
        <div className="list">
          {data.map((n) => (
            <button
              key={n.id}
              className="list-item"
              style={{ alignItems: 'flex-start', background: n.read ? undefined : 'color-mix(in srgb, var(--primary) 6%, transparent)' }}
              onClick={async () => {
                if (!n.read) await api(`/notifications/${n.id}/read`, { method: 'POST' }).catch(() => {})
                if (n.targetPath) navigate(n.targetPath)
                else mutate(data.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
              }}
            >
              <span className="list-item-icon"><Icon name={n.type === 'comment' ? 'comment' : 'inbox'} size={20} /></span>
              <span className="list-item-body">
                <span className="list-item-title" style={{ fontWeight: n.read ? 500 : 700 }}>{n.title}</span>
                <span className="list-item-sub">{n.description}</span>
                <span className="small muted">{timeAgo(n.createdAt)}</span>
              </span>
              {!n.read && <span style={{ width: 8, height: 8, borderRadius: 8, background: 'var(--primary)', marginTop: 8 }} aria-label="읽지 않음" />}
            </button>
          ))}
        </div>
      )}
    </Screen>
  )
}
