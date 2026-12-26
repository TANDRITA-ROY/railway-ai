package com.railmate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateProfileRequest(
        @NotBlank(message = "Name is required") String name,
        @Pattern(regexp = "^[0-9]{10}$", message = "Phone must contain exactly 10 digits") String phone
) {}