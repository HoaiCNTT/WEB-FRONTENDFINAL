"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

import userApi from "@/lib/api/userApi";
import branchApi from "@/lib/api/branchApi";
import roleApi from "@/lib/api/roleApi";

import styles from "../../../../../styles/dashboard/users-edit.module.css";

export default function UserEditPage() {
  const router = useRouter();
  const { id } = useParams();

  /* ================= STATE ================= */
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [branchOptions, setBranchOptions] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [password, setPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    status: true,
  });

  // branch ↔ role 1–1
  const [branchRoles, setBranchRoles] = useState([]);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, branchRes, roleRes] = await Promise.all([
          userApi.get(id),
          branchApi.getAll(),
          roleApi.getAll(),
        ]);

        const user = userRes.data.data;

        setBranchOptions(branchRes.data.data || []);
        setRoleOptions(roleRes.data.data || []);

        setForm({
          name: user.name || "",
          username: user.username || "",
          email: user.email || "",
          phone: user.phone || "",
          status: user.status === 1,
        });

        // map pivot branch ↔ role
        setBranchRoles(
          user.user_branches?.map((b) => ({
            branch_id: String(b.branch_id),
            role_id: String(b.role_id),
          })) || []
        );


        setAvatarPreview(user.avatar_url);
      } catch (e) {
        console.error(e);
        setError("Không tải được dữ liệu người dùng");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  /* ================= HANDLERS ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const updateBranchRole = (index, key, value) => {
    const updated = [...branchRoles];
    updated[index][key] = value;
    setBranchRoles(updated);
  };

  const addBranchRole = () => {
    setBranchRoles([...branchRoles, { branch_id: "", role_id: "" }]);
  };

  const removeBranchRole = (index) => {
    setBranchRoles(branchRoles.filter((_, i) => i !== index));
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("username", form.username);
      formData.append("email", form.email);
      formData.append("phone", form.phone || "");
      formData.append("status", form.status ? 1 : 0);
      if (password) {
        formData.append("password", password);
      }

      // Laravel PUT + FormData
      formData.append("_method", "PUT");

      // branches payload (pivot)
      branchRoles.forEach((item, index) => {
        if (item.branch_id && item.role_id) {
          formData.append(`branches[${index}][branch_id]`, item.branch_id);
          formData.append(`branches[${index}][role_id]`, item.role_id);
        }
      });

      if (avatarFile instanceof File) {
        formData.append("avatar", avatarFile);
      }

      await userApi.update(id, formData);
      router.push("/dashboard/users");
    } catch (e) {
      console.error(e.response?.data);
      setError(
        e.response?.data?.message ||
        "Cập nhật người dùng thất bại"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Đang tải dữ liệu...</div>;
  }

  /* ================= UI ================= */
  return (
    <div className={styles.page}>
      <h1>Chỉnh sửa người dùng</h1>
      {error && <div className={styles.error}>{error}</div>}

      <form className={styles.form} onSubmit={handleSubmit}>
        {/* AVATAR */}
        <div className={styles.avatarBox}>
          {avatarPreview && <img src={avatarPreview} alt="Avatar" />}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                setAvatarFile(file);
                setAvatarPreview(URL.createObjectURL(file));
              }
            }}
          />
        </div>
        <label>
          Tên đầy đủ
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>

        <label>
          Username
          <input name="username" value={form.username} onChange={handleChange} required />
        </label>

        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>

        <label>
          Mật khẩu mới (để trống nếu không đổi)
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        <label>
          Số điện thoại
          <input name="phone" value={form.phone} onChange={handleChange} />
        </label>

        <label>
          Trạng thái
          <select
            value={form.status ? "1" : "0"}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, status: e.target.value === "1" }))
            }
          >
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>
        </label>

        {/* BRANCH ROLE TABLE */}
        <div className={styles.branchBlock}>
          <h3>Chi nhánh & Vai trò</h3>

          {branchRoles.map((item, index) => (
            <div key={index} className={styles.branchRow}>
              <select
                value={item.branch_id}
                onChange={(e) =>
                  updateBranchRole(index, "branch_id", e.target.value)
                }
              >
                <option value="">-- Chi nhánh --</option>
                {branchOptions.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <select
                value={item.role_id}
                onChange={(e) =>
                  updateBranchRole(index, "role_id", e.target.value)
                }
              >
                <option value="">-- Vai trò --</option>
                {roleOptions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => removeBranchRole(index)}
              >
                ✕
              </button>
            </div>
          ))}

          <button type="button" className={styles.addBtn} onClick={addBranchRole}>
            + Thêm chi nhánh
          </button>
        </div>

        <button
          type="submit"
          disabled={saving}
          className={styles.submitBtn}
        >
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </form>
    </div>
  );
}
