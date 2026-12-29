import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiService";

interface Train { id: number; trainNumber: string; name: string; }
interface Station { id: number; code: string; name: string; }
interface Coach { id: number; train: Train; coachNumber: string; coachType: string; totalSeats: number; }

interface SeatInventory {
    id: number;
    train: Train;
    coach: Coach;
    fromStation: Station;
    toStation: Station;
    journeyDate: string;
    availableSeats: number;
    fare: number;
}

interface InventoryForm {
    trainId: string;
    coachId: string;
    fromStationId: string;
    toStationId: string;
    journeyDate: string;
    availableSeats: string;
    fare: string;
}

const emptyForm: InventoryForm = {
    trainId: "", coachId: "", fromStationId: "", toStationId: "",
    journeyDate: "", availableSeats: "", fare: "",
};

export default function AdminSeatInventory() {
    const [trains, setTrains] = useState<Train[]>([]);
    const [coaches, setCoaches] = useState<Coach[]>([]);
    const [stations, setStations] = useState<Station[]>([]);
    const [rows, setRows] = useState<SeatInventory[]>([]);
    const [form, setForm] = useState<InventoryForm>(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const loadAll = async () => {
        setLoading(true);
        setError("");
        try {
            const [trainRes, coachRes, stationRes, rowRes] = await Promise.all([
                apiFetch("/api/trains"),
                apiFetch("/api/coachs"),
                apiFetch("/api/stations"),
                apiFetch("/api/seat-inventory"),
            ]);
            if (!trainRes.ok || !coachRes.ok || !stationRes.ok || !rowRes.ok) {
                throw new Error("Could not load seat inventory data");
            }
            setTrains(await trainRes.json());
            setCoaches(await coachRes.json());
            setStations(await stationRes.json());
            setRows(await rowRes.json());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Load failed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    // Only coaches that belong to the selected train
    const coachesForTrain = coaches.filter((c) => String(c.train.id) === form.trainId);

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError("");
        setMessage("");

        if (form.fromStationId === form.toStationId) {
            setError("From and to stations must be different.");
            return;
        }

        const body = JSON.stringify({
            train: { id: Number(form.trainId) },
            coach: { id: Number(form.coachId) },
            fromStation: { id: Number(form.fromStationId) },
            toStation: { id: Number(form.toStationId) },
            journeyDate: form.journeyDate,
            availableSeats: Number(form.availableSeats),
            fare: Number(form.fare),
        });

        const url = editingId ? `/api/seat-inventory/${editingId}` : "/api/seat-inventory";
        const method = editingId ? "PUT" : "POST";

        try {
            const response = await apiFetch(url, { method, body });

            if (!response.ok) {
                if (response.status === 403) throw new Error("Only admins can change seat inventory.");
                throw new Error(`Save failed (${response.status})`);
            }

            setMessage(editingId ? "Inventory updated." : "Inventory added.");
            resetForm();
            await loadAll();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed");
        }
    };

    const startEdit = (row: SeatInventory) => {
        setEditingId(row.id);
        setForm({
            trainId: String(row.train.id),
            coachId: String(row.coach.id),
            fromStationId: String(row.fromStation.id),
            toStationId: String(row.toStation.id),
            journeyDate: row.journeyDate,
            availableSeats: String(row.availableSeats),
            fare: String(row.fare),
        });
        setMessage("");
        setError("");
    };

    const handleDelete = async (row: SeatInventory) => {
        if (!window.confirm(`Delete inventory for coach ${row.coach.coachNumber} on ${row.journeyDate}?`)) return;

        setError("");
        setMessage("");
        try {
            const response = await apiFetch(`/api/seat-inventory/${row.id}`, { method: "DELETE" });
            if (response.status === 409) {
                throw new Error("This inventory has bookings, so it can't be deleted.");
            }
            if (!response.ok) throw new Error(`Delete failed (${response.status})`);
            setMessage("Inventory deleted.");
            await loadAll();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    };

    return (
        <section className="admin-trains">
            <h3>{editingId ? "Edit seat inventory" : "Add seat inventory"}</h3>

            <form onSubmit={handleSubmit} className="admin-form">
                <select
                    value={form.trainId}
                    onChange={(e) => setForm({ ...form, trainId: e.target.value, coachId: "" })}
                    required
                >
                    <option value="">Train</option>
                    {trains.map((t) => (
                        <option key={t.id} value={t.id}>{t.trainNumber} - {t.name}</option>
                    ))}
                </select>

                <select
                    value={form.coachId}
                    onChange={(e) => setForm({ ...form, coachId: e.target.value })}
                    required
                    disabled={!form.trainId}
                >
                    <option value="">{form.trainId ? "Coach" : "Pick a train first"}</option>
                    {coachesForTrain.map((c) => (
                        <option key={c.id} value={c.id}>{c.coachNumber} ({c.coachType})</option>
                    ))}
                </select>

                <select
                    value={form.fromStationId}
                    onChange={(e) => setForm({ ...form, fromStationId: e.target.value })}
                    required
                >
                    <option value="">From station</option>
                    {stations.map((s) => (
                        <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                    ))}
                </select>

                <select
                    value={form.toStationId}
                    onChange={(e) => setForm({ ...form, toStationId: e.target.value })}
                    required
                >
                    <option value="">To station</option>
                    {stations.map((s) => (
                        <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                    ))}
                </select>

                <input
                    type="date"
                    value={form.journeyDate}
                    onChange={(e) => setForm({ ...form, journeyDate: e.target.value })}
                    required
                />

                <input
                    type="number"
                    min={0}
                    placeholder="Available seats"
                    value={form.availableSeats}
                    onChange={(e) => setForm({ ...form, availableSeats: e.target.value })}
                    required
                />

                <input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Fare (₹)"
                    value={form.fare}
                    onChange={(e) => setForm({ ...form, fare: e.target.value })}
                    required
                />

                <button type="submit">{editingId ? "Save changes" : "Add inventory"}</button>
                {editingId && (
                    <button type="button" onClick={resetForm}>Cancel</button>
                )}
            </form>

            {message && <p className="admin-message">{message}</p>}
            {error && <p className="auth-error">{error}</p>}

            <h3>Seat inventory</h3>
            {loading ? (
                <p>Loading...</p>
            ) : rows.length === 0 ? (
                <p>No inventory yet.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>Date</th>
                        <th>Train</th>
                        <th>Coach</th>
                        <th>From</th>
                        <th>To</th>
                        <th>Seats</th>
                        <th>Fare</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {rows.map((row) => (
                        <tr key={row.id}>
                            <td>{row.journeyDate}</td>
                            <td>{row.train.trainNumber}</td>
                            <td>{row.coach.coachNumber}</td>
                            <td>{row.fromStation.code}</td>
                            <td>{row.toStation.code}</td>
                            <td>{row.availableSeats}</td>
                            <td>₹{row.fare}</td>
                            <td>
                                <button onClick={() => startEdit(row)}>Edit</button>
                                <button onClick={() => handleDelete(row)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}