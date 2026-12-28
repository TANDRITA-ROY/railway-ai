import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiService";

interface Train {
    id: number;
    trainNumber: string;
    name: string;
}

interface Station {
    id: number;
    code: string;
    name: string;
}

interface TrainStop {
    id: number;
    train: Train;
    station: Station;
    stopNumber: number;
    arrivalTime: string | null;
    departureTime: string | null;
    dayNumber: number;
}

interface StopForm {
    trainId: string;
    stationId: string;
    stopNumber: string;
    arrivalTime: string;
    departureTime: string;
    dayNumber: string;
}

const emptyForm: StopForm = {
    trainId: "",
    stationId: "",
    stopNumber: "",
    arrivalTime: "",
    departureTime: "",
    dayNumber: "1",
};

// Input type="time" gives "HH:mm", the backend expects "HH:mm:ss"
const toApiTime = (value: string) => (value ? `${value}:00` : null);

export default function AdminTrainStops() {
    const [trains, setTrains] = useState<Train[]>([]);
    const [stations, setStations] = useState<Station[]>([]);
    const [stops, setStops] = useState<TrainStop[]>([]);
    const [selectedTrainId, setSelectedTrainId] = useState<string>("");
    const [form, setForm] = useState<StopForm>(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const loadAll = async () => {
        setLoading(true);
        setError("");
        try {
            const [trainRes, stationRes, stopRes] = await Promise.all([
                apiFetch("/api/trains"),
                apiFetch("/api/stations"),
                apiFetch("/api/train-stops"),
            ]);
            if (!trainRes.ok || !stationRes.ok || !stopRes.ok) {
                throw new Error("Could not load train stops data");
            }
            setTrains(await trainRes.json());
            setStations(await stationRes.json());
            setStops(await stopRes.json());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Load failed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    // Only the stops of the selected train are shown, sorted by stop number
    const visibleStops = stops
        .filter((s) => String(s.train.id) === selectedTrainId)
        .sort((a, b) => a.stopNumber - b.stopNumber);

    const resetForm = () => {
        setForm({ ...emptyForm, trainId: selectedTrainId });
        setEditingId(null);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError("");
        setMessage("");

        const body = JSON.stringify({
            train: { id: Number(form.trainId) },
            station: { id: Number(form.stationId) },
            stopNumber: Number(form.stopNumber),
            arrivalTime: toApiTime(form.arrivalTime),
            departureTime: toApiTime(form.departureTime),
            dayNumber: Number(form.dayNumber),
        });

        const url = editingId ? `/api/train-stops/${editingId}` : "/api/train-stops";
        const method = editingId ? "PUT" : "POST";

        try {
            const response = await apiFetch(url, { method, body });

            if (!response.ok) {
                if (response.status === 403) throw new Error("Only admins can change train stops.");
                if (response.status === 409) throw new Error("A stop with this number already exists for this train.");
                throw new Error(`Save failed (${response.status})`);
            }

            setMessage(editingId ? "Stop updated." : "Stop added.");
            setForm({ ...emptyForm, trainId: form.trainId });
            setEditingId(null);
            await loadAll();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed");
        }
    };

    const startEdit = (stop: TrainStop) => {
        setEditingId(stop.id);
        setForm({
            trainId: String(stop.train.id),
            stationId: String(stop.station.id),
            stopNumber: String(stop.stopNumber),
            arrivalTime: stop.arrivalTime ? stop.arrivalTime.slice(0, 5) : "",
            departureTime: stop.departureTime ? stop.departureTime.slice(0, 5) : "",
            dayNumber: String(stop.dayNumber),
        });
        setMessage("");
        setError("");
    };

    const handleDelete = async (stop: TrainStop) => {
        if (!window.confirm(`Delete stop ${stop.stopNumber} (${stop.station.code})?`)) return;

        setError("");
        setMessage("");
        try {
            const response = await apiFetch(`/api/train-stops/${stop.id}`, { method: "DELETE" });
            if (!response.ok) throw new Error(`Delete failed (${response.status})`);
            setMessage("Stop deleted.");
            await loadAll();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    };

    return (
        <section className="admin-trains">
            <h3>Train Stops</h3>

            <label>
                Train:{" "}
                <select
                    value={selectedTrainId}
                    onChange={(e) => {
                        setSelectedTrainId(e.target.value);
                        setForm({ ...emptyForm, trainId: e.target.value });
                        setEditingId(null);
                    }}
                >
                    <option value="">Select a train</option>
                    {trains.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.trainNumber} - {t.name}
                        </option>
                    ))}
                </select>
            </label>

            {selectedTrainId && (
                <>
                    <h3>{editingId ? "Edit stop" : "Add stop"}</h3>

                    <form onSubmit={handleSubmit} className="admin-form">
                        <select
                            value={form.stationId}
                            onChange={(e) => setForm({ ...form, stationId: e.target.value })}
                            required
                        >
                            <option value="">Station</option>
                            {stations.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.code} - {s.name}
                                </option>
                            ))}
                        </select>

                        <input
                            type="number"
                            min={1}
                            placeholder="Stop no."
                            value={form.stopNumber}
                            onChange={(e) => setForm({ ...form, stopNumber: e.target.value })}
                            required
                        />

                        <label>
                            Arrival{" "}
                            <input
                                type="time"
                                value={form.arrivalTime}
                                onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
                            />
                        </label>

                        <label>
                            Departure{" "}
                            <input
                                type="time"
                                value={form.departureTime}
                                onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
                            />
                        </label>

                        <input
                            type="number"
                            min={1}
                            placeholder="Day"
                            value={form.dayNumber}
                            onChange={(e) => setForm({ ...form, dayNumber: e.target.value })}
                            required
                        />

                        <button type="submit">{editingId ? "Save changes" : "Add stop"}</button>
                        {editingId && (
                            <button type="button" onClick={resetForm}>Cancel</button>
                        )}
                    </form>
                </>
            )}

            {message && <p className="admin-message">{message}</p>}
            {error && <p className="auth-error">{error}</p>}

            {selectedTrainId && (
                <>
                    <h3>Stops in order</h3>
                    {loading ? (
                        <p>Loading...</p>
                    ) : visibleStops.length === 0 ? (
                        <p>No stops yet for this train.</p>
                    ) : (
                        <table className="admin-table">
                            <thead>
                            <tr>
                                <th>No.</th>
                                <th>Station</th>
                                <th>Arrival</th>
                                <th>Departure</th>
                                <th>Day</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            {visibleStops.map((stop) => (
                                <tr key={stop.id}>
                                    <td>{stop.stopNumber}</td>
                                    <td>{stop.station.code} - {stop.station.name}</td>
                                    <td>{stop.arrivalTime ?? "-"}</td>
                                    <td>{stop.departureTime ?? "-"}</td>
                                    <td>{stop.dayNumber}</td>
                                    <td>
                                        <button onClick={() => startEdit(stop)}>Edit</button>
                                        <button onClick={() => handleDelete(stop)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                </>
            )}
        </section>
    );
}