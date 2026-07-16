'use client'

import styles from '../../../styles/(main)/contact.module.css'
import { useState } from 'react'
import publicContactApi from "@/lib/api/publicContactApi"

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  })

  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSuccess('')
    setLoading(true)

    try {
      // ✅ Gọi public API
      await publicContactApi.create(form)

      // ✅ Nếu thành công
      setSuccess('Gửi liên hệ thành công!')
      setForm({ name: '', email: '', phone: '', message: '' })

    } catch (err) {
      // Nếu Laravel trả về lỗi validate 422
      if (err.errors) {
        const fieldErrors = {}
        Object.keys(err.errors).forEach((key) => {
          fieldErrors[key] = err.errors[key][0]
        })
        setErrors(fieldErrors)
      } else {
        alert(err.message || 'Không thể kết nối server')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Liên hệ đặt món</h1>

      <div className={styles.mapWrapper}>
        <iframe
          src="https://www.google.com/maps/embed?..." // Link map thật của bạn
          width="100%"
          height="250"
          style={{ border: 0, display: 'block' }}
          loading="lazy"
        />
      </div>

      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <input
            name="name"
            className={styles.input}
            placeholder="Họ và tên khách hàng"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <p className={styles.errorText}>{errors.name}</p>}
        </div>

        <div className={styles.formGroup}>
          <input
            name="email"
            className={styles.input}
            placeholder="Địa chỉ Email"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <p className={styles.errorText}>{errors.email}</p>}
        </div>

        <div className={styles.formGroup}>
          <input
            name="phone"
            className={styles.input}
            placeholder="Số điện thoại"
            value={form.phone}
            onChange={handleChange}
          />
          {errors.phone && <p className={styles.errorText}>{errors.phone}</p>}
        </div>

        <div className={styles.formGroup}>
          <textarea
            name="message"
            className={styles.textarea}
            placeholder="Bạn muốn nhắn nhủ điều gì với nhà hàng?"
            value={form.message}
            onChange={handleChange}
          />
          {errors.message && <p className={styles.errorText}>{errors.message}</p>}
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Đang gửi tin...' : 'Gửi yêu cầu ngay!'}
        </button>

        {success && <div className={styles.successMsg}>{success}</div>}
      </form>
    </div>
  )
}
