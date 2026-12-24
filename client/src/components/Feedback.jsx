export function Loading() { return <div className="notice">Loading records...</div>; }
export function ErrorMessage({ children }) { return children ? <div className="alert error">{children}</div> : null; }
export function EmptyState({ children = 'No records found.' }) { return <div className="empty-state">{children}</div>; }
