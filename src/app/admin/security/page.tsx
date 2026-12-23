"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ConfirmDialog, ToastBanner } from "@/components/admin/ConfirmDialog";

interface UserRow {
  id: string;
  email: string;
  name: string;
  role: "owner" | "editor";
  twoFactorEnabled: boolean;
}

export default function AdminSecurityPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [canManage, setCanManage] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"editor" | "owner">("editor");
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);
  const [toast, setToast] = useState<{ tone: "success" | "error"; msg: string } | null>(null);

  const loadUsers = async () => {
    const res = await adminFetch<{ users: UserRow[] }>("/api/admin/users");
    if (res.ok) {
      setUsers(res.data.users ?? []);
      setCanManage(true);
    } else {
      setCanManage(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const logoutEverywhere = async () => {
    const res = await adminFetch("/api/auth/logout-all", { method: "POST" });
    setLogoutAllOpen(false);
    if (res.ok) {
      router.replace("/admin/login");
    }
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({ email, name, password, role }),
    });
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Could not create user." });
      return;
    }
    setEmail("");
    setName("");
    setPassword("");
    setToast({ tone: "success", msg: "Account created. Mandatory 2FA setup will trigger on first sign-in." });
    loadUsers();
  };

  const deleteUser = async (id: string) => {
    const res = await adminFetch(`/api/admin/users?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Delete failed." });
      return;
    }
    setToast({ tone: "success", msg: "User removed." });
    loadUsers();
  };

  return (
    <AdminShell
      title="Security & 2FA"
      subtitle="Session revocation, PBKDF2-SHA256 + TOTP enforcement, and role management"
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      <div className="nm-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="nm-card h-11 w-11 flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5 text-[color:var(--nm-accent-text)]" />
          </div>
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
              Active Sessions &amp; 2FA
            </h2>
            <p className="text-sm text-[color:var(--nm-muted)]">
              PBKDF2-SHA256 password hashing (100,000 rounds via Web Crypto), mandatory RFC 6238 TOTP 2FA, HttpOnly SameSite=Lax cookies, and 12h idle / 7d absolute session expiry are enforced on every request.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setLogoutAllOpen(true)}
          className="nm-btn h-11 px-5 text-sm text-[color:var(--nm-error-ink)] inline-flex items-center gap-2"
        >
          <LogOut className="h-4 w-4" /> Log out everywhere
        </button>
      </div>

      {canManage && (
        <div className="nm-card p-6 space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
            Team Accounts (Owner &amp; Editor RBAC)
          </h2>

          <form onSubmit={createUser} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="md:col-span-3 nm-inset h-10 px-3 text-sm" />
            <input required type="email" placeholder="email@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} className="md:col-span-3 nm-inset h-10 px-3 text-sm" />
            <input required type="password" minLength={12} placeholder="Temp password (12+)" value={password} onChange={(e) => setPassword(e.target.value)} className="md:col-span-2 nm-inset h-10 px-3 text-sm" />
            <select value={role} onChange={(e) => setRole(e.target.value as "editor" | "owner")} className="md:col-span-2 nm-inset h-10 px-3 text-sm">
              <option value="editor">Editor</option>
              <option value="owner">Owner</option>
            </select>
            <button type="submit" className="md:col-span-2 nm-btn-primary h-10 px-4 text-sm inline-flex items-center justify-center gap-1.5">
              <UserPlus className="h-4 w-4" /> Add
            </button>
          </form>

          <ul className="space-y-2.5 list-none p-0 m-0">
            {users.map((u) => (
              <li key={u.id} className="nm-inset p-4 flex flex-wrap items-center justify-between gap-3 rounded-xl">
                <div>
                  <p className="text-sm font-bold text-[color:var(--nm-ink)]">
                    {u.name} <span className="text-xs font-normal text-[color:var(--nm-muted)]">({u.email})</span>
                  </p>
                  <p className="text-xs text-[color:var(--nm-muted)]">
                    Role: <strong>{u.role}</strong> · 2FA: {u.twoFactorEnabled ? "Enabled" : "Pending first login"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteUser(u.id)}
                  className="nm-btn h-9 px-3 text-xs text-[color:var(--nm-error-ink)] inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        open={logoutAllOpen}
        title="Log out everywhere?"
        description="This revokes every active session token across all browsers and devices immediately. You will need to sign in again with your password and 2FA code."
        confirmLabel="Revoke all sessions"
        onCancel={() => setLogoutAllOpen(false)}
        onConfirm={logoutEverywhere}
      />
    </AdminShell>
  );
}
