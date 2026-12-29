import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiService";
import { getRole } from "../../services/authService";

type UserRole = "USER" | "SUPPORT" | "ADMIN";

interface AppUser {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: UserRole;
}

const ROLES: UserRole[] = ["USER", "SUPPORT", "ADMIN"];

export default function AdminUsers() {
    const [users, setUsers] = useState<AppUser[]>([]);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const isAdmin = getRole() === "ADMIN";

    const loadUsers = async () => {
        setLoading(true);
        setError("");
        try {
            const response = await apiFetch("/api/users");
            if (!response.ok) throw new Error(`Could not load users (${response.status})`);
            setUsers(await response.json());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleRoleChange = async (user: AppUser, newRole: UserRole) => {
        if (newRole === user.role) return;
        if (!window.confirm(`Change ${user.name}'s role from ${user.role} to ${newRole}?`)) return;

        setError("");
        setMessage("");
        try {
            const response = await apiFetch(`/api/users/${user.id}/role`, {
                method: "PUT",
                body: JSON.stringify({ role: newRole }),
            });
            if (response.status === 400) {
                const text = await response.text();
                throw new Error(text || "You cannot change your own role.");
            }
            if (!response.ok) throw new Error(`Role change failed (${response.status})`);

            setMessage(`${user.name} is now ${newRole}.`);
            await loadUsers();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Role change failed");
        }
    };

    const handleDelete = async (user: AppUser) => {
        if (!window.confirm(`Delete user ${user.name} (${user.email})? This cannot be undone.`)) return;

        setError("");
        setMessage("");
        try {
            const response = await apiFetch(`/api/users/${user.id}`, { method: "DELETE" });
            if (response.status === 409) {
                throw new Error("This user has bookings, so the account can't be deleted.");
            }
            if (response.status === 400) {
                throw new Error("You cannot delete your own account here.");
            }
            if (!response.ok) throw new Error(`Delete failed (${response.status})`);

            setMessage(`${user.name} was deleted.`);
            await loadUsers();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    };

    const term = search.trim().toLowerCase();
    const filtered = term
        ? users.filter(
            (u) =>
                u.name.toLowerCase().includes(term) ||
                u.email.toLowerCase().includes(term)
        )
        : users;

    return (
        <section className="admin-trains">
            <h3>Users</h3>

            <input
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ maxWidth: 320 }}
            />

            {message && <p className="admin-message">{message}</p>}
            {error && <p className="auth-error">{error}</p>}

            {loading ? (
                <p>Loading...</p>
            ) : filtered.length === 0 ? (
                <p>No users found.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {filtered.map((user) => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.phone ?? "-"}</td>
                            <td>
                                <select
                                    value={user.role}
                                    disabled={!isAdmin}
                                    onChange={(e) =>
                                        handleRoleChange(user, e.target.value as UserRole)
                                    }
                                >
                                    {ROLES.map((r) => (
                                        <option key={r} value={r}>{r}</option>
                                    ))}
                                </select>
                            </td>
                            <td>
                                {isAdmin && (
                                    <button onClick={() => handleDelete(user)}>Delete</button>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}