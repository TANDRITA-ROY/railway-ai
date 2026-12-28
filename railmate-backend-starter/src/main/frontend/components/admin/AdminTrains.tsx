import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiService";

interface Train {
    id: number;
    trainNumber: string;
    name: string;
    active: boolean | null;
}

interface TrainForm {
    trainNumber: string;
    name: string;
    active: boolean;
}

const emptyForm: TrainForm = { trainNumber: "", name: "", active: true };

export default function AdminTrains() {
    const [trains, setTrains] = useState<Train[]>([]);
    const [form, setForm] = useState<TrainForm>(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const loadTrains = async () => {
        setLoading(true);
        try {
            const response = await apiFetch("/api/trains");
            if (!response.ok) throw new Error(`Could not load trains (${response.status})`);
            setTrains(await response.json());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load trains");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTrains();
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
            trainNumber: form.trainNumber.trim(),
            name: form.name.trim(),
            active: form.active,
        });

        const url = editingId ? `/api/trains/${editingId}` : "/api/trains";
        const method = editingId ? "PUT" : "POST";

        try {
            const response = await apiFetch(url, { method, body });

            if (!response.ok) {
                if (response.status === 409) {
                    throw new Error("That train number already exists.");
                }
                if (response.status === 403) {
                    throw new Error("Only admins can change trains.");
                }
                throw new Error(`Save failed (${response.status})`);
            }

            setMessage(editingId ? "Train updated." : "Train created.");
            resetForm();
            await loadTrains();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed");
        }
    };

    const startEdit = (train: Train) => {
        setEditingId(train.id);
        setForm({
            trainNumber: train.trainNumber,
            name: train.name,
            active: train.active ?? true,
        });
        setMessage("");
        setError("");
    };

    const handleDelete = async (train: Train) => {
        if (!window.confirm(`Delete train ${train.trainNumber}?`)) return;

        setError("");
        setMessage("");

        try {
            const response = await apiFetch(`/api/trains/${train.id}`, { method: "DELETE" });

            if (response.status === 409) {
                throw new Error("This train has stops, inventory or bookings, so it can't be deleted.");
            }
            if (!response.ok) {
                throw new Error(`Delete failed (${response.status})`);
            }

            setMessage("Train deleted.");
            await loadTrains();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    };

    return (
        <section className="admin-trains">
            <h3>{editingId ? "Edit train" : "Add train"}</h3>

            <form onSubmit={handleSubmit} className="admin-form">
                <input
                    placeholder="Train number (e.g. 19029)"
                    value={form.trainNumber}
                    onChange={(e) => setForm({ ...form, trainNumber: e.target.value })}
                    required
                />
                <input
                    placeholder="Train name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                />
                <label>
                    <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    />
                    Active
                </label>

                <button type="submit">{editingId ? "Save changes" : "Create train"}</button>
                {editingId && (
                    <button type="button" onClick={resetForm}>Cancel</button>
                )}
            </form>

            {message && <p className="admin-message">{message}</p>}
            {error && <p className="auth-error">{error}</p>}

            <h3>Trains</h3>
            {loading ? (
                <p>Loading...</p>
            ) : trains.length === 0 ? (
                <p>No trains yet.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>Number</th>
                        <th>Name</th>
                        <th>Active</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {trains.map((train) => (
                        <tr key={train.id}>
                            <td>{train.trainNumber}</td>
                            <td>{train.name}</td>
                            <td>{train.active ? "Yes" : "No"}</td>
                            <td>
                                <button onClick={() => startEdit(train)}>Edit</button>
                                <button onClick={() => handleDelete(train)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}