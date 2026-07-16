'use client';

import { useState } from "react";
import { feedbackApi } from "../../lib/api/feedbackApi";
import styles from "./FeedbackPage.module.css";

export default function FeedbackPage() {
  const [form, setForm] = useState({ name: "", email: "", rating: 5, message: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await feedbackApi.create(form);
      alert("Gửi feedback thành công!");
      setForm({ name: "", email: "", rating: 5, message: "" });
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra, vui lòng thử lại!");
    }
    setLoading(false);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Gửi phản hồi</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        <input type="text" name="name" placeholder="Họ và tên" value={form.name} onChange={handleChange} className={styles.input} required/>
        <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} className={styles.input} required/>
        <input type="number" name="rating" min="1" max="5" value={form.rating} onChange={handleChange} className={styles.input} required/>
        <textarea name="message" placeholder="Nội dung feedback" value={form.message} onChange={handleChange} className={styles.textarea} rows={5} required/>
        <button type="submit" disabled={loading} className={styles.button}>
          {loading ? "Đang gửi..." : "Gửi phản hồi"}
        </button>
      </form>
    </div>
  );
}
