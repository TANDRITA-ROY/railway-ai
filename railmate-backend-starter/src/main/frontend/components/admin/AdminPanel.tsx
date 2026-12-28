import { useState } from "react";
import AdminTrains from "./AdminTrains";
import AdminStations from "./AdminStations";
import AdminTrainStops from "./AdminTrainStops";
import "./admin.css";

type AdminTab = "trains" | "stations" | "stops" | "coaches" | "seats";

export default function AdminPanel() {
    const [tab, setTab] = useState<AdminTab>("trains");

    return (
        <div className="admin-panel">
            <h2>Admin Dashboard</h2>

            <nav className="admin-tabs" aria-label="Admin sections">
                <button className={tab === "trains" ? "active" : ""} onClick={() => setTab("trains")}>
                    Trains
                </button>
                <button className={tab === "stations" ? "active" : ""} onClick={() => setTab("stations")}>
                    Stations
                </button>
                <button className={tab === "stops" ? "active" : ""} onClick={() => setTab("stops")}>
                    Train Stops
                </button>
                <button className={tab === "coaches" ? "active" : ""} onClick={() => setTab("coaches")}>
                    Coaches
                </button>
                <button className={tab === "seats" ? "active" : ""} onClick={() => setTab("seats")}>
                    Seat Inventory
                </button>
            </nav>

            {tab === "trains" && <AdminTrains />}
            {tab === "stations" && <AdminStations />}
            {tab === "stops" && <AdminTrainStops />}
            {tab === "coaches" && <p>Coaches: coming in Step 5.</p>}
            {tab === "seats" && <p>Seat inventory: coming in Step 6.</p>}
        </div>
    );
}