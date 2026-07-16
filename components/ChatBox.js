'use client';

import Markdown from 'react-markdown';

import Link from 'next/link';

import { useEffect, useState } from 'react';

import axiosClient from '../lib/axiosClient';

import styles from '../styles/ChatBox.module.css';

export default function ChatBox() {

  const [open, setOpen] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      type: 'text',
      content:
        '🤖 Xin chào! Tôi là FastFood AI, tôi có thể giúp gì cho bạn hôm nay?',
    }
  ]);

  const [input, setInput] = useState('');

  const [sessionId, setSessionId] = useState(null);

  const [loading, setLoading] = useState(false);

  /*
  |--------------------------------------------------------------------------
  | SESSION
  |--------------------------------------------------------------------------
  */

  useEffect(() => {

    let id =
      localStorage.getItem(
        'chat_session_id'
      );

    if (!id) {

      id = crypto.randomUUID();

      localStorage.setItem(
        'chat_session_id',
        id
      );
    }

    setSessionId(id);

    loadHistory(id);

  }, []);

  /*
  |--------------------------------------------------------------------------
  | LOAD HISTORY
  |--------------------------------------------------------------------------
  */

  const loadHistory = async (id) => {

    try {

      const res = await axiosClient.get(
        `/chatbot/history/${id}`
      );

      if (res.data?.data?.length > 0) {

        setMessages(res.data.data);
      }

    } catch (err) {

      console.log(err);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | SEND MESSAGE
  |--------------------------------------------------------------------------
  */

  const sendMessage = async () => {

    if (
      !input.trim()
      || !sessionId
      || loading
    ) return;

    const text = input;

    /*
    |--------------------------------------------------------------------------
    | USER MESSAGE
    |--------------------------------------------------------------------------
    */

    setMessages(prev => [

      ...prev,

      {
        role: 'user',
        type: 'text',
        content: text
      }

    ]);

    setInput('');

    setLoading(true);

    try {

      const res =
        await axiosClient.post(

          '/chatbot/send',

          {
            session_id: sessionId,
            message: text
          }
        );

      /*
      |--------------------------------------------------------------------------
      | AI MESSAGE
      |--------------------------------------------------------------------------
      */

      setMessages(prev => [

        ...prev,

        {

          role: 'assistant',

          type:
            res.data.type || 'text',

          content:
            res.data.message,

          products:
            res.data.products || []

        }

      ]);

    } catch (err) {

      console.log(err);

      setMessages(prev => [

        ...prev,

        {
          role: 'assistant',
          type: 'text',
          content:
            '⚠️ Xin lỗi, server đang gặp lỗi.'
        }

      ]);
    }

    setLoading(false);
  };

  /*
  |--------------------------------------------------------------------------
  | CLEAR CHAT
  |--------------------------------------------------------------------------
  */

  const clearChat = async () => {

    if (!sessionId) return;

    try {

      await axiosClient.delete(
        `/chatbot/${sessionId}`
      );

      setMessages([

        {
          role: 'assistant',
          type: 'text',
          content:
            '🤖 Xin chào! Tôi là FastFood AI, tôi có thể giúp gì cho bạn hôm nay?'
        }

      ]);

    } catch (err) {

      console.log(err);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | UI
  |--------------------------------------------------------------------------
  */

  return (
    <>
      {/* FLOAT BUTTON */}

      <button
        className={styles.fab}
        onClick={() => setOpen(!open)}
      >
        💬
      </button>

      {/* CHATBOX */}

      {open && (

        <div className={styles.chatbox}>

          {/* HEADER */}

          <div className={styles.header}>

            <span>
              FastFood AI
            </span>

            <div
              style={{
                display: 'flex',
                gap: 10,
                alignItems: 'center',
                cursor: 'pointer'
              }}
            >

              <span onClick={clearChat}>
                🗑
              </span>

              <span
                onClick={() => setOpen(false)}
              >
                ✖
              </span>

            </div>

          </div>

          {/* BODY */}

          <div className={styles.body}>

            {messages.map((m, i) => (

              <div
                key={i}
                className={
                  m.role === 'assistant'
                    ? styles.bot
                    : styles.user
                }
              >

                {/* TEXT */}

                <Markdown>
                  {m.content}
                </Markdown>

                {/* PRODUCTS */}

                {m.type === 'products' && (

                  <div
                    className={
                      styles.productList
                    }
                  >

                    {m.products.map(product => (

                      <div
                        key={product.id}
                        className={
                          styles.productCard
                        }
                      >

                        {/* IMAGE */}

                        <img
                          src={product.image}
                          alt={product.name}
                          className={
                            styles.productImage
                          }
                        />

                        {/* INFO */}

                        <div
                          className={
                            styles.productInfo
                          }
                        >

                          {/* CLICK NAME */}

                          <Link
                            href={`/products/${product.id}`}
                            className={
                              styles.productName
                            }
                          >
                            {product.name}
                          </Link>

                          <p>
                            {Number(product.price)
                              .toLocaleString()}
                            {' '}
                            VNĐ
                          </p>

                        </div>

                      </div>

                    ))}

                  </div>

                )}

              </div>

            ))}

            {/* LOADING */}

            {loading && (

              <div className={styles.bot}>

                <span className={styles.typing}></span>

                🤖 Đang suy nghĩ...

              </div>

            )}

          </div>

          {/* FOOTER */}

          <div className={styles.footer}>

            <input
              value={input}
              onChange={(e) =>
                setInput(e.target.value)
              }
              onKeyDown={(e) =>
                e.key === 'Enter'
                && sendMessage()
              }
              placeholder="Nhập tin nhắn..."
            />

            <button onClick={sendMessage}>
              Gửi
            </button>

          </div>

        </div>

      )}
    </>
  );
}