
const API_BASE_URL = "http://localhost:8080";

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    userId: number;
    name: string;
    email: string;
    message: string;
    token: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    phone: string;
}

export interface RegisterResponse {
    userId: number;
    name: string;
    email: string;
    message: string;
}

export const login = async (
    request: LoginRequest
): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        throw new Error("Login failed. Please check your credentials.");
    }

    return response.json();
};

export const register = async (
    request: RegisterRequest
): Promise<RegisterResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        throw new Error("Registration failed. Please check your details.");
    }

    return response.json();
};


const TOKEN_KEY = "railmate_token";
const USER_KEY = "railmate_user";

export const saveAuthData = (data: LoginResponse): void => {
    sessionStorage.setItem(TOKEN_KEY, data.token);

    sessionStorage.setItem(
        USER_KEY,
        JSON.stringify({
            userId: data.userId,
            name: data.name,
            email: data.email,
        })
    );
};

export const getToken = (): string | null => {
    return sessionStorage.getItem(TOKEN_KEY);
};

export const logout = (): void => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
};

