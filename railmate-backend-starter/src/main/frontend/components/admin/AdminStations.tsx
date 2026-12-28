import { useEffect, useState } from "react";
import { apiFetch } from "../../services/apiService";

interface Station {
    id: number;
    code: string;
    name: string;
    city: string;
    state: string;
}

interface StationForm {
    code: string;
    name: string;
    city: string;
    state: string;
}

const emptyForm: StationForm = { code: "", name: "", city: "", state: "" };

export default function AdminStations() {
    const [stations, setStations] = useState<Station[]>([]);
    const [form, setForm] = useState<StationForm>(emptyForm);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const loadStations = async () => {
        setLoading(true);
        try {
            const response = await apiFetch("/api/stations");
            if (!response.ok) throw new Error(`Could not load stations (${response.status})`);
            setStations(await response.json());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load stations");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStations();
    }, []);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError("");
        setMessage("");

        const body = JSON.stringify({
            code: form.code.trim().toUpperCase(),
            name: form.name.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
        });

        try {
            const response = await apiFetch("/api/stations", { method: "POST", body });

            if (!response.ok) {
                if (response.status === 403) throw new Error("Only admins can add stations.");
                if (response.status === 409) throw new Error(`Station code ${form.code.toUpperCase()} already exists.`);
                throw new Error(`Save failed (${response.status})`);
            }

            setMessage("Station added.");
            setForm(emptyForm);
            await loadStations();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Save failed");
        }
    };

    const handleDelete = async (station: Station) => {
        if (!window.confirm(`Delete station ${station.code} (${station.name})?`)) return;

        setError("");
        setMessage("");
        try {
            const response = await apiFetch(`/api/stations/${station.id}`, { method: "DELETE" });
            if (response.status === 409) {
                throw new Error("This station is used by a train stop, so it can't be deleted.");
            }
            if (!response.ok) throw new Error(`Delete failed (${response.status})`);
            setMessage("Station deleted.");
            await loadStations();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed");
        }
    };

    return (
        <section className="admin-trains">
            <h3>Add station</h3>

            <form onSubmit={handleSubmit} className="admin-form">
                <input
                    placeholder="Code (e.g. KOL)"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    required
                />
                <input
                    placeholder="Station name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                />
                <input
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                />
                <input
                    placeholder="State"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    required
                />
                <button type="submit">Add station</button>
            </form>

            {message && <p className="admin-message">{message}</p>}
            {error && <p className="auth-error">{error}</p>}

            <h3>Stations</h3>
            {loading ? (
                <p>Loading...</p>
            ) : stations.length === 0 ? (
                <p>No stations yet. Add one above.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>Code</th>
                        <th>Name</th>
                        <th>City</th>
                        <th>State</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {stations.map((station) => (
                        <tr key={station.id}>
                            <td>{station.code}</td>
                            <td>{station.name}</td>
                            <td>{station.city}</td>
                            <td>{station.state}</td>
                            <td>
                                <button onClick={() => handleDelete(station)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}