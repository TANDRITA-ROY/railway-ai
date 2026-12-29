import { useState } from "react";
import AdminTrains from "./AdminTrains";
import AdminStations from "./AdminStations";
import AdminTrainStops from "./AdminTrainStops";
import AdminCoaches from "./AdminCoaches";
import AdminSeatInventory from "./AdminSeatInventory";
import AdminUsers from "./AdminUsers";
import "./admin.css";

type AdminTab = "trains" | "stations" | "stops" | "coaches" | "seats" | "users";

export default function AdminPanel() {
    const [tab, setTab] = useState<AdminTab>("trains");

    const tabs: { key: AdminTab; label: string }[] = [
        { key: "trains", label: "Trains" },
        { key: "stations", label: "Stations" },
        { key: "stops", label: "Train Stops" },
        { key: "coaches", label: "Coaches" },
        { key: "seats", label: "Seat Inventory" },
        { key: "users", label: "Users" },
    ];

    return (
        <div className="admin-panel">
            <h2>Admin Dashboard</h2>

            <nav className="admin-tabs" aria-label="Admin sections">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        className={tab === t.key ? "active" : ""}
                        onClick={() => setTab(t.key)}
                    >
                        {t.label}
                    </button>
                ))}
            </nav>

            {tab === "trains" && <AdminTrains />}
            {tab === "stations" && <AdminStations />}
            {tab === "stops" && <AdminTrainStops />}
            {tab === "coaches" && <AdminCoaches />}
            {tab === "seats" && <AdminSeatInventory />}
            {tab === "users" && <AdminUsers />}
        </div>
    );
}