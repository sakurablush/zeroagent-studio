export function InspectorSetupNotice({
  message,
  onOpenKeys,
  onOpenPrivacy,
}: {
  message: string
  onOpenKeys?: () => void
  onOpenPrivacy?: () => void
}) {
  return (
    <aside className="inspector-setup-notice" role="status" aria-labelledby="inspector-setup-title">
      <p id="inspector-setup-title" className="inspector-setup-notice-title">
        Setup required
      </p>
      <p className="inspector-setup-notice-body">{message}</p>
      {(onOpenKeys || onOpenPrivacy) && (
        <div className="inspector-setup-notice-actions">
          {onOpenKeys && (
            <button type="button" className="inspector-setup-notice-btn" onClick={onOpenKeys}>
              Open Keys
            </button>
          )}
          {onOpenPrivacy && (
            <button
              type="button"
              className="inspector-setup-notice-btn inspector-setup-notice-btn--secondary"
              onClick={onOpenPrivacy}
            >
              Privacy &amp; cloud providers
            </button>
          )}
        </div>
      )}
    </aside>
  )
}
