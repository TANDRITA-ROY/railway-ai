package com.railmate.service;

import com.railmate.dto.BookingCancellationResponse;
import org.springframework.stereotype.Service;

@Service
public class BookingCancellationConfirmationService {

    private final CancellationConfirmationStore confirmationStore;
    private final BookingCancellationService cancellationService;

    public BookingCancellationConfirmationService(
            CancellationConfirmationStore confirmationStore,
            BookingCancellationService cancellationService
    ) {
        this.confirmationStore = confirmationStore;
        this.cancellationService = cancellationService;
    }

    public BookingCancellationResponse confirmCancellation(
            String confirmationToken,
            Long authenticatedUserId
    ) {

        CancellationConfirmationStore.PendingCancellation pending =
                confirmationStore.consume(
                        confirmationToken,
                        authenticatedUserId
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Invalid, expired, already-used, or unauthorized cancellation token."
                        )
                );

        return cancellationService.executeCancellation(
                pending.bookingId(),
                authenticatedUserId
        );
    }
}