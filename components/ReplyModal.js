export default function ReplyModal({
  open,
  onClose,
  contact,
  onSend,
  loading,
  message,
  setMessage,
}) {
  if (!open) return null;

  return (
    <div className="ff-modal-overlay">
      <div className="ff-modal">
        <h2 className="ff-modal-title">Reply to contact</h2>

        <div className="ff-modal-info">
          <b>Name:</b> {contact.name}<br />
          <b>Email:</b> {contact.email}
        </div>

        <textarea
          className="ff-textarea"
          rows={6}
          placeholder="Write your reply..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <div className="ff-modal-actions">
          <button onClick={onClose} className="ff-btn-cancel">
            Cancel
          </button>
          <button
            onClick={onSend}
            disabled={loading}
            className="ff-btn-primary"
          >
            {loading ? "Sending..." : "Send Reply"}
          </button>
        </div>
      </div>
    </div>
  );
}
