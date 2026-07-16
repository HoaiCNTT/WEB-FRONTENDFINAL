"use client";

import { useEffect, useMemo, useState } from "react";
import contactApi from "@/lib/api/contactApi";
import "@/styles/dashboard/ContactsPage.css";

const PAGE_SIZE = 2;

export default function ContactsPage() {
  /* ================= STATE ================= */
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  // reply
  const [replyOpen, setReplyOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);

  // filter
  const [search, setSearch] = useState("");

  // pagination
  const [page, setPage] = useState(1);

  /* ================= FETCH ================= */
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await contactApi.getAll();
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.data || [];
      setContacts(data);
    } catch (e) {
      console.error(e);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= FILTER ================= */
  const filteredContacts = useMemo(() => {
    if (!search) return contacts;

    return contacts.filter((c) =>
      `${c.name} ${c.email} ${c.phone || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [contacts, search]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.ceil(filteredContacts.length / PAGE_SIZE);

  const paginatedContacts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredContacts.slice(start, start + PAGE_SIZE);
  }, [filteredContacts, page]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  /* ================= ACTION ================= */
  const handleDelete = async (id) => {
    if (!confirm("Delete this contact?")) return;

    try {
      await contactApi.delete(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert("Delete failed");
    }
  };

  const handleReply = async () => {
    if (!replyMessage.trim()) {
      alert("Message is empty");
      return;
    }

    if (!selectedContact) return;

    try {
      setSending(true);

      await contactApi.reply(selectedContact.id, {
        message: replyMessage,
      });

      alert("Reply sent successfully 🎉");

      setReplyOpen(false);
      setReplyMessage("");
      setSelectedContact(null);
    } catch (e) {
      console.error(e);
      alert("Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="ff-loading">Loading contacts...</div>;
  }

  /* ================= RENDER ================= */
  return (
    <div className="ff-container">
      <div className="ff-wrapper">
        {/* ===== HEADER ===== */}
        <div className="ff-header">
          <h1 className="ff-title">📞 Contacts</h1>
        </div>

        {/* ===== FILTER ===== */}
        <div className="ff-filter-bar">
          <input
            className="ff-input"
            placeholder="🔍 Search name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* ===== TABLE ===== */}
        <div className="ff-table-card">
          <table className="ff-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sender</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Message</th>
                <th>Created</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedContacts.length ? (
                paginatedContacts.map((c) => (
                  <tr key={c.id}>
                    <td className="ff-id">#{c.id}</td>
                    <td className="ff-title-cell">{c.name}</td>
                    <td className="ff-email">{c.email}</td>
                    <td>{c.phone || "—"}</td>
                    <td className="ff-message">
                      {c.message?.length > 60
                        ? c.message.slice(0, 60) + "..."
                        : c.message}
                    </td>
                    <td className="ff-date">
                      {new Date(c.created_at).toLocaleString("vi-VN")}
                    </td>
                    <td className="ff-actions">
                      <button
                        className="ff-reply-btn"
                        onClick={() => {
                          setSelectedContact(c);
                          setReplyMessage("");
                          setReplyOpen(true);
                        }}
                      >
                        Reply
                      </button>
                      <button
                        className="ff-delete-btn"
                        onClick={() => handleDelete(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="ff-empty">
                    No contacts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ===== PAGINATION ===== */}
        {totalPages > 1 && (
          <div className="ff-pagination">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`ff-page-btn ${page === i + 1 ? "active" : ""}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ===== REPLY MODAL ===== */}
      {replyOpen && selectedContact && (
        <div className="ff-modal-overlay">
          <div className="ff-modal">
            <h2 className="ff-modal-title">
              Reply to {selectedContact.name}
            </h2>

            <p className="ff-modal-sub">
              📧 {selectedContact.email}
            </p>

            <textarea
              className="ff-textarea"
              rows={5}
              placeholder="Type your reply message..."
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              disabled={sending}
            />

            <div className="ff-modal-actions">
              <button
                onClick={handleReply}
                disabled={sending}
                className="ff-btn-primary"
              >
                {sending ? "Sending..." : "Send Reply"}
              </button>

              <button
                onClick={() => {
                  setReplyOpen(false);
                  setReplyMessage("");
                  setSelectedContact(null);
                }}
                disabled={sending}
                className="ff-btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
