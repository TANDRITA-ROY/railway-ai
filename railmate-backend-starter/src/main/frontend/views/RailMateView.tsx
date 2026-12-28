import { useState } from "react";
import "./RailMateView.css";
import "./booking-features.css";

import RailwayDataPanel from "../components/RailwayDataPanel";
import ChatPanel from "../components/ChatPanel";
import BookNow from "../components/BookNow";
import MyBookings from "../components/MyBookings";
import AdminPanel from "../components/admin/AdminPanel";

import LoginView from "../components/auth/LoginView";
import RegisterView from "../components/auth/RegisterView";

import { getToken, getRole, logout } from "../services/authService";

type Page = "dashboard" | "book" | "bookings" | "admin";
type AuthPage = "login" | "register";

export default function RailMateView() {
    const [page, setPage] = useState<Page>("dashboard");

    const [isAuthenticated, setIsAuthenticated] = useState(
        () => Boolean(getToken())
    );

    const [authPage, setAuthPage] = useState<AuthPage>("login");

    // Read on every render. The role is saved before onLoginSuccess runs.
    const isAdmin = getRole() === "ADMIN";

    const handleLoginSuccess = () => {
        setIsAuthenticated(true);
        setPage("dashboard");
    };

    const handleLogout = () => {
        logout();
        setIsAuthenticated(false);
        setAuthPage("login");
        setPage("dashboard");
    };

    if (!isAuthenticated) {
        if (authPage === "register") {
            return (
                <RegisterView
                    onRegisterSuccess={() => setAuthPage("login")}
                    onLoginClick={() => setAuthPage("login")}
                />
            );
        }

        return (
            <LoginView
                onLoginSuccess={handleLoginSuccess}
                onRegisterClick={() => setAuthPage("register")}
            />
        );
    }

    return (
        <div className="railmate-dashboard">
            <header className="railmate-header feature-header">
                <div>
                    <div className="railmate-brand">RailMate</div>
                    <div className="railmate-subtitle">
                        Your intelligent railway booking platform
                    </div>
                </div>

                <nav className="feature-nav" aria-label="Main navigation">
                    <button
                        className={page === "dashboard" ? "active" : ""}
                        onClick={() => setPage("dashboard")}
                    >
                        Dashboard
                    </button>

                    <button
                        className={page === "book" ? "active" : ""}
                        onClick={() => setPage("book")}
                    >
                        Book Now
                    </button>

                    <button
                        className={page === "bookings" ? "active" : ""}
                        onClick={() => setPage("bookings")}
                    >
                        My Bookings
                    </button>

                    {isAdmin && (
                        <button
                            className={page === "admin" ? "active" : ""}
                            onClick={() => setPage("admin")}
                        >
                            Admin
                        </button>
                    )}

                    <button onClick={handleLogout}>Logout</button>
                </nav>
            </header>

            {page === "dashboard" && (
                <main className="railmate-content">
                    <section className="railmate-panel">
                        <RailwayDataPanel />
                    </section>

                    <section className="railmate-panel">
                        <ChatPanel />
                    </section>
                </main>
            )}

            {page === "book" && (
                <main className="feature-main">
                    <BookNow />
                </main>
            )}

            {page === "bookings" && (
                <main className="feature-main">
                    <MyBookings />
                </main>
            )}

            {page === "admin" && isAdmin && (
                <main className="feature-main">
                    <AdminPanel />
                </main>
            )}
        </div>
    );
}