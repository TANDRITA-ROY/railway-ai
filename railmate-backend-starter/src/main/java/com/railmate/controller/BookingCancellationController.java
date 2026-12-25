package com.railmate.controller;

import com.railmate.dto.BookingCancellationPreparationResponse;
import com.railmate.dto.BookingCancellationResponse;
import com.railmate.dto.BookingCancellationConfirmationRequest;
import com.railmate.entity.User;
import com.railmate.service.BookingCancellationConfirmationService;
import com.railmate.service.BookingCancellationService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingCancellationController {

    private final BookingCancellationService cancellationService;
    private final BookingCancellationConfirmationService confirmationService;

    public BookingCancellationController(
            BookingCancellationService cancellationService,
            BookingCancellationConfirmationService confirmationService) {
        this.cancellationService = cancellationService;
        this.confirmationService = confirmationService;
    }
    @PreAuthorize("hasRole('USER')")
    @PostMapping("/{bookingId}/cancellation-request")
    public BookingCancellationPreparationResponse requestCancellation(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal User user
    ) {
        return cancellationService.requestCancellation(
                bookingId,
                user.getId()
        );
    }

    @PreAuthorize("hasRole('USER')")
    @PostMapping("/cancel")
    public BookingCancellationResponse confirmCancellation(
            @Valid @RequestBody BookingCancellationConfirmationRequest request,
            @AuthenticationPrincipal User user
    ) {
        return confirmationService.confirmCancellation(
                request.confirmationToken(),
                user.getId()
        );
    }
}