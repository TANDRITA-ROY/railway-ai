package com.railmate.dto;

public class LoginResponse {

    private Long userId;
    private String name;
    private String email;
    private String message;
    private String token;
    private String role;

    public LoginResponse(
            Long userId,
            String name,
            String email,
            String message,
            String token,
            String role
    ) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.message = message;
        this.token = token;
        this.role = role;
    }

    public Long getUserId() { return userId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getMessage() { return message; }
    public String getToken() { return token; }
    public String getRole() { return role; }
}