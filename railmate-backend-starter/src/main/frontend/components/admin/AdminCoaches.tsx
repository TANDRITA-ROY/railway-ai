import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiService";

interface Train {
    id: number;
    trainNumber: string;
    name: string;
}

interface Coach {
    id: number;
    train: Train;
    coachNumber: string;
    coachType: string;
    totalSeats: number;
}

interface CoachForm {
    trainId: string;
    coachNumber: string;
    coachType: string;
    totalSeats: string;
}

const emptyForm: CoachForm = { trainId: "", coachNumber: "", coachType: "", totalSeats: "" };

export default function AdminCoaches() {
    const [trains, setTrains] = useState<Train[]>([]);
    const [coaches, setCoaches] = useState<Coach[]>([]);
    const [form, setForm] = useState<CoachForm>(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const loadAll = async () => {
        setLoading(true);
        setError("");
        try {
            const [trainRes, coachRes] = await Promise.all([
                apiFetch("/api/trains"),
                apiFetch("/api/coachs"),
            ]);
            if (!trainRes.ok || !coachRes.ok) {
                throw new Error("Could not load coaches");
            }
            setTrains(await trainRes.json());
            setCoaches(await coachRes.json());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Load failed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError("");
        setMessage("");

        const body = JSON.stringify({
            train: { id: Number(form.trainId) },
            coachNumber: form.coachNumber.trim(),
            coachType: form.coachType.trim(),
            totalSeats: Number(form.totalSeats),
        });

        const url = editingId ? `/api/coachs/${editingId}` : "/api/coachs";
        const method = editingId ? "PUT" : "POST";

        try {
            const response = await apiFetch(url, { method, body });

            if (!response.ok) {
                if (response.status === 403) throw new Error("Only admins can change coaches.");
                if (response.status === 409) throw new Error("This coach number already exists on that train.");
                throw new Error(`Save failed (${response.status})`);
            }

            setMessage(editingId ? "Coach updated." : "Coach added.");
            resetForm();
            await loadAll();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed");
        }
    };

    const startEdit = (coach: Coach) => {
        setEditingId(coach.id);
        setForm({
            trainId: String(coach.train.id),
            coachNumber: coach.coachNumber,
            coachType: coach.coachType,
            totalSeats: String(coach.totalSeats),
        });
        setMessage("");
        setError("");
    };

    const handleDelete = async (coach: Coach) => {
        if (!window.confirm(`Delete coach ${coach.coachNumber}?`)) return;

        setError("");
        setMessage("");
        try {
            const response = await apiFetch(`/api/coachs/${coach.id}`, { method: "DELETE" });
            if (response.status === 409) {
                throw new Error("This coach has seat inventory or bookings, so it can't be deleted.");
            }
            if (!response.ok) throw new Error(`Delete failed (${response.status})`);
            setMessage("Coach deleted.");
            await loadAll();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    };

    return (
        <section className="admin-trains">
            <h3>{editingId ? "Edit coach" : "Add coach"}</h3>

            <form onSubmit={handleSubmit} className="admin-form">
                <select
                    value={form.trainId}
                    onChange={(e) => setForm({ ...form, trainId: e.target.value })}
                    required
                >
                    <option value="">Select train</option>
                    {trains.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.trainNumber} - {t.name}
                        </option>
                    ))}
                </select>

                <input
                    placeholder="Coach number (e.g. S1)"
                    value={form.coachNumber}
                    onChange={(e) => setForm({ ...form, coachNumber: e.target.value })}
                    required
                />

                <input
                    placeholder="Coach type (e.g. SL, 3A, 2A)"
                    value={form.coachType}
                    onChange={(e) => setForm({ ...form, coachType: e.target.value })}
                    required
                />

                <input
                    type="number"
                    min={1}
                    placeholder="Total seats"
                    value={form.totalSeats}
                    onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
                    required
                />

                <button type="submit">{editingId ? "Save changes" : "Add coach"}</button>
                {editingId && (
                    <button type="button" onClick={resetForm}>Cancel</button>
                )}
            </form>

            {message && <p className="admin-message">{message}</p>}
            {error && <p className="auth-error">{error}</p>}

            <h3>Coaches</h3>
            {loading ? (
                <p>Loading...</p>
            ) : coaches.length === 0 ? (
                <p>No coaches yet.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>Train</th>
                        <th>Coach</th>
                        <th>Type</th>
                        <th>Seats</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {coaches.map((coach) => (
                        <tr key={coach.id}>
                            <td>{coach.train.trainNumber}</td>
                            <td>{coach.coachNumber}</td>
                            <td>{coach.coachType}</td>
                            <td>{coach.totalSeats}</td>
                            <td>
                                <button onClick={() => startEdit(coach)}>Edit</button>
                                <button onClick={() => handleDelete(coach)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}