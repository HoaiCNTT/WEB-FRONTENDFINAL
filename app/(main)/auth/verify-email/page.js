'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import publicClient from '@/api/publicClient'
import styles from '@/styles/(main)/auth.module.css'

export default function VerifyEmailPage() {
  const searchParams = useSearchParams()
  const [message, setMessage] = useState('Đang xác thực email...')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const verify = async () => {
      const id = searchParams.get('id')
      const hash = searchParams.get('hash')

      if (!id || !hash) {
        setMessage('Link xác thực không hợp lệ')
        setLoading(false)
        return
      }

      try {
        const res = await publicClient.get(`/email/verify/${id}/${hash}`)
        setMessage(res.message || 'Xác thực thành công! Bạn có thể đăng nhập.')
      } catch (err) {
        setMessage(
          err.response?.data?.message || 'Xác thực thất bại. Link có thể đã hết hạn.'
        )
      } finally {
        setLoading(false)
      }
    }

    verify()
  }, [searchParams])

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1>Xác thực Email</h1>
        <p>{loading ? 'Đang xử lý...' : message}</p>
      </div>
    </div>
  )
}
