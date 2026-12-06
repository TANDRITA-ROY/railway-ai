
import { useState } from "react";
import { login, saveAuthData } from "../../services/authService";
import "./auth.css";

interface LoginViewProps {
    onLoginSuccess: () => void;
    onRegisterClick: () => void;
}

export default function LoginView({
                                      onLoginSuccess,
                                      onRegisterClick,
                                  }: LoginViewProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (event: React.FormEvent) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await login({
                email,
                password,
            });

            saveAuthData(response);

            onLoginSuccess();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>RailMate</h1>
                <h2>Welcome Back</h2>
                <p>Login to continue your railway journey.</p>

                <form onSubmit={handleLogin}>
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
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    {error && <p className="auth-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p>
                    Don't have an account?{" "}
                    <button type="button" onClick={onRegisterClick}>
                        Register
                    </button>
                </p>
            </div>
        </div>
    );
}
