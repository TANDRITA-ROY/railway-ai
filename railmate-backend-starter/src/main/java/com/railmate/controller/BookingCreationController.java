package com.railmate.controller;

import com.railmate.dto.BookingCreationRequest;
import com.railmate.dto.BookingCreationResponse;
import com.railmate.dto.BookingPreparationResponse;
import com.railmate.entity.User;
import com.railmate.service.BookingCreationService;
import com.railmate.service.BookingPreparationService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingCreationController {

    private final BookingPreparationService bookingPreparationService;

    public BookingCreationController(
            BookingPreparationService bookingPreparationService
    ) {
        this.bookingPreparationService = bookingPreparationService;
    }

    // New endpoint for the frontend's review-before-confirm flow.
    @PostMapping("/prepare")
    public BookingPreparationResponse prepareBooking(
            @Valid @RequestBody BookingCreationRequest request,
            @AuthenticationPrincipal User user
    ) {
        BookingCreationRequest authenticatedRequest =
                new BookingCreationRequest(
                        user.getId(),
                        request.trainNumber(),
                        request.source(),
                        request.destination(),
                        request.journeyDate(),
                        request.coachType(),
                        request.passengers()
                );

        return bookingPreparationService.prepareBooking(
                authenticatedRequest
        );
    }

    // Existing endpoint retained for compatibility.
//    @PostMapping("/create")
//    public BookingCreationResponse createBooking(
//            @Valid @RequestBody BookingCreationRequest request
//    ) {
//        return bookingCreationService.createBooking(request);
//    }
}
