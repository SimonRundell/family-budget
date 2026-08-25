/**
 * A friendly placeholder for lists/pages with no data yet.
 * @param {{icon:React.ReactNode,title:string,description?:string,action?:React.ReactNode}} props
 */
export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">{icon}</div>
      <h3 className="display-md">{title}</h3>
      {description && <p className="text-muted">{description}</p>}
      {action}
    </div>
  );
}
