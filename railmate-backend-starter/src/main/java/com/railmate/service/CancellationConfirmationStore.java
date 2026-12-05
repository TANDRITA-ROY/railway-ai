
package com.railmate.service;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Component
public class CancellationConfirmationStore {

    private final ConcurrentMap<String, PendingCancellation> pending =
            new ConcurrentHashMap<>();

    public String create(Long bookingId, Long userId) {

        String token = UUID.randomUUID().toString();

        PendingCancellation request = new PendingCancellation(
                bookingId,
                userId,
                Instant.now().plusSeconds(300)
        );

        pending.put(token, request);

        return token;
    }

    public Optional<PendingCancellation> consume(
            String token,
            Long authenticatedUserId
    ) {
        if (token == null || token.isBlank() || authenticatedUserId == null) {
            return Optional.empty();
        }

        PendingCancellation request = pending.get(token);

        if (request == null) {
            return Optional.empty();
        }

        // Verify that the authenticated user owns this cancellation token.
        if (!authenticatedUserId.equals(request.userId())) {
            return Optional.empty();
        }

        // Check token expiration.
        if (!Instant.now().isBefore(request.expiresAt())) {
            pending.remove(token, request);
            return Optional.empty();
        }

        // Consume the token only once.
        if (!pending.remove(token, request)) {
            return Optional.empty();
        }

        return Optional.of(request);
    }

    public record PendingCancellation(
            Long bookingId,
            Long userId,
            Instant expiresAt
    ) {}
}
