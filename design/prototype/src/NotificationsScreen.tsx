import {Bell,Trash} from '@phosphor-icons/react';

type NotificationScreenItem={id:string;title:string;read:boolean;createdAt:string};
type NotificationScreenAction={type:'open';id:string}|{type:'delete';id:string};

/** Notification list presentation; read and deletion transactions remain with the application. */
export function NotificationsScreen({notifications,onAction}:{notifications:NotificationScreenItem[];onAction:(action:NotificationScreenAction)=>void}){
 return <main className="secondary-screen notifications-screen">
  <div className="page-heading"><h1>Notifications</h1></div>
  <div className="schedule-scope">In-app only</div>
  <div className="schedule-group">{notifications.length?notifications.map(notification=><div className="notification-row" key={notification.id}>
   <button className={'notification-open'+(notification.read?'':' unread')} onClick={()=>onAction({type:'open',id:notification.id})}>
    <span>{notification.title}</span>
    <small>{notification.read?'Read':'Unread'} · {new Date(notification.createdAt).toLocaleString()}</small>
   </button>
   <button className="icon-button danger-button" aria-label={'Delete notification '+notification.title} onClick={()=>onAction({type:'delete',id:notification.id})}><Trash size={19}/></button>
  </div>):<div className="schedule-empty"><Bell size={27}/><span>No notifications</span></div>}</div>
 </main>;
}
