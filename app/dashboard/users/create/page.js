"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import userApi from "@/lib/api/userApi";
import branchApi from "@/lib/api/branchApi";
import roleApi from "@/lib/api/roleApi";
import styles from "../../../../styles/dashboard/users-create.module.css";

export default function UserCreatePage() {
  const router = useRouter();

  // Form state
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState(true); // mặc định active
  const [branches, setBranches] = useState([]);
  const [roles, setRoles] = useState([]);

  // Data options
  const [branchOptions, setBranchOptions] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);

  // Loading + error
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState("");

  // Fetch branches và roles từ API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [branchRes, roleRes] = await Promise.all([
          branchApi.getAll(),
          roleApi.getAll(),
        ]);
        setBranchOptions(branchRes.data?.data || []);
        setRoleOptions(roleRes.data?.data || []);
      } catch (e) {
        console.error("Fetch branches/roles error:", e);
        setError("Lỗi tải dữ liệu chi nhánh hoặc vai trò");
      } finally {
        setFetchingData(false);
      }
    };
    fetchData();
  }, []);

  // Handle submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !username || !email || !password) {
      setError("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    setLoading(true);

    try {
      await userApi.create({
        name,
        username,
        email,
        phone,
        password,
        password_confirmation: password,
        status: status ? 1 : 0, // gửi 1 (active) hoặc 0 (inactive)
        role_ids: roles.map((id) => Number(id)),
        branches: branches.map((branchId) => ({
        branch_id: branchId,
        role_id: roles[branches.indexOf(branchId)],
        }))
      });

      router.push("/dashboard/users");
    } catch (e) {
      console.error("Create user error:", e);
      console.error("Response data:", e.response?.data);
      setError(e.response?.data?.message || "Lỗi tạo người dùng");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData)
    return <div className={styles.loading}>Đang tải dữ liệu...</div>;

  return (
    <div className={styles.page}>
      <h1>Tạo người dùng mới</h1>
      {error && <div className={styles.error}>{error}</div>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <label>
          Tên đầy đủ <span className={styles.required}>*</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Nhập tên đầy đủ"
          />
        </label>

        <label>
          Username <span className={styles.required}>*</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder="Nhập username"
          />
        </label>

        <label>
          Email <span className={styles.required}>*</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Nhập email"
          />
        </label>

        <label>
          Số điện thoại
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nhập số điện thoại"
          />
        </label>

        <label>
          Mật khẩu <span className={styles.required}>*</span>
          <div className={styles.passwordWrapper}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Nhập mật khẩu"
            />
            <button
              type="button"
              className={styles.toggleBtn}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </div>
        </label>

        <label>
          Trạng thái
          <select
            value={status ? "active" : "inactive"}
            onChange={(e) => setStatus(e.target.value === "active")}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>

        <label>
          Chi nhánh (có thể chọn nhiều)
          <select
            multiple
            value={branches}
            onChange={(e) =>
              setBranches(Array.from(e.target.selectedOptions, (opt) => opt.value))
            }
          >
            {branchOptions.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Vai trò (có thể chọn nhiều)
          <select
            multiple
            value={roles}
            onChange={(e) =>
              setRoles(Array.from(e.target.selectedOptions, (opt) => opt.value))
            }
          >
            {roleOptions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" disabled={loading} className={styles.submitBtn}>
          {loading ? "Đang tạo..." : "Tạo người dùng"}
        </button>
      </form>
    </div>
  );
}
