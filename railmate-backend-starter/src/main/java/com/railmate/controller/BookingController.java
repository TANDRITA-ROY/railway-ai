
package com.railmate.controller;

import com.railmate.dto.BookingDetailsResponse;
import com.railmate.entity.Booking;
import com.railmate.entity.User;
import com.railmate.service.BookingDetailsService;
import com.railmate.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService service;
    private final BookingDetailsService bookingDetailsService;

    public BookingController(
            BookingService service,
            BookingDetailsService bookingDetailsService
    ) {
        this.service = service;
        this.bookingDetailsService = bookingDetailsService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Booking> create(
            @Valid @RequestBody Booking value,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.create(value, user));
    }

    @GetMapping
    public ResponseEntity<List<BookingDetailsResponse>> findAll(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(
                bookingDetailsService.getAllBookingDetails(user)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingDetailsResponse> findById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        BookingDetailsResponse response =
                bookingDetailsService.getBookingDetails(id, user);

        return ResponseEntity.ok(response);
    }

}
