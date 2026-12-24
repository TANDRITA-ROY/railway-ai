package com.railmate.controller;

import com.railmate.dto.BookingConfirmationRequest;
import com.railmate.dto.BookingCreationResponse;
import com.railmate.entity.User;
import com.railmate.service.BookingConfirmationService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingConfirmationController {

    private final BookingConfirmationService confirmationService;

    public BookingConfirmationController(
            BookingConfirmationService confirmationService
    ) {
        this.confirmationService = confirmationService;
    }

    @PreAuthorize("hasRole('USER')")
    @PostMapping("/confirm")
    public BookingCreationResponse confirmBooking(
            @Valid @RequestBody BookingConfirmationRequest request,
            @AuthenticationPrincipal User user
    ) {
        return confirmationService.confirmBooking(
                request.confirmationToken(),
                user.getId()
        );
    }
}