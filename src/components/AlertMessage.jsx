export default function AlertMessage({ type = 'danger', children, onDismiss }) {
  if (!children) return null

  return (
    <div className={`alert alert-${type} alert-dismissible fade show`} role={type === 'danger' ? 'alert' : 'status'}>
      {children}
      {onDismiss && (
        <button type="button" className="btn-close" aria-label="Dismiss message" onClick={onDismiss} />
      )}
    </div>
  )
}
