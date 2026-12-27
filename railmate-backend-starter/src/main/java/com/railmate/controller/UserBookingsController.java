package com.railmate.controller;

import com.railmate.dto.UserBookingResponse;
import com.railmate.entity.Role;
import com.railmate.entity.User;
import com.railmate.service.UserBookingsService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserBookingsController {

    private final UserBookingsService userBookingsService;

    public UserBookingsController(UserBookingsService userBookingsService) {
        this.userBookingsService = userBookingsService;
    }

    @GetMapping("/{userId}/bookings")
    public List<UserBookingResponse> getUserBookings(
            @PathVariable Long userId,
            @AuthenticationPrincipal User currentUser) {

        boolean staff = currentUser.getRole() == Role.ADMIN
                || currentUser.getRole() == Role.SUPPORT;

        // Regular users may only read their own bookings
        if (!staff && !currentUser.getId().equals(userId)) {
            throw new AccessDeniedException("You can only view your own bookings.");
        }

        return userBookingsService.getUserBookings(userId);
    }
}