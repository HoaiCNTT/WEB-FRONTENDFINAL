"use client";

import { useEffect, useState } from "react";
import settingApi from "@/lib/api/settingApi";
import styles from "../../../styles/dashboard/settings.module.css";

export default function SettingsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  /* ================= FETCH ================= */
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await settingApi.getAll();
      setItems(res.data?.data ?? []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ================= UPDATE ONE ================= */
  const updateSetting = async (item, value) => {
    setSavingId(item.id);

    try {
      await settingApi.update(item.id, {
        value
      });

      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, value } : i
        )
      );
    } catch (e) {
      alert("Cập nhật thất bại");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <div>Đang tải...</div>;

  /* ================= RENDER ================= */
  return (
    <div className={styles.page}>
      <h1>⚙️ Cài đặt hệ thống</h1>

      <div className={styles.list}>
        {items.map((item) => (
          <div key={item.id} className={styles.card}>
            <div className={styles.info}>
              <h3>{item.label}</h3>
              {item.description && (
                <p className={styles.desc}>{item.description}</p>
              )}
            </div>

            <div className={styles.control}>
              {/* BOOLEAN */}
              {item.type === "boolean" && (
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={!!item.value}
                    disabled={savingId === item.id}
                    onChange={(e) =>
                      updateSetting(item, e.target.checked ? 1 : 0)
                    }
                  />
                  <span className={styles.slider}></span>
                </label>
              )}

              {/* NUMBER */}
              {item.type === "int" && (
                <input
                  type="number"
                  value={item.value}
                  disabled={savingId === item.id}
                  onBlur={(e) =>
                    updateSetting(item, e.target.value)
                  }
                  onChange={() => {}}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
