
import { useState } from "react";
import { register } from "../../services/authService";
import "./auth.css";

interface RegisterViewProps {
    onRegisterSuccess: () => void;
    onLoginClick: () => void;
}

export default function RegisterView({
                                         onRegisterSuccess,
                                         onLoginClick,
                                     }: RegisterViewProps) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (event: React.FormEvent) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            await register({
                name,
                email,
                password,
                phone,
            });

            onRegisterSuccess();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Registration failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>RailMate</h1>
                <h2>Create Account</h2>
                <p>Register to start your railway journey.</p>

                <form onSubmit={handleRegister}>
                    <div>
                        <label>Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Enter your name"
                            required
                        />
                    </div>

                    <div>
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <div>
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Create a password"
                            required
                        />
                    </div>

                    <div>
                        <label>Phone</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(event) => setPhone(event.target.value)}
                            placeholder="Enter your 10-digit phone number"
                            required
                        />
                    </div>

                    {error && <p className="auth-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating account..." : "Register"}
                    </button>
                </form>

                <p>
                    Already have an account?{" "}
                    <button type="button" onClick={onLoginClick}>
                        Login
                    </button>
                </p>
            </div>
        </div>
    );
}
