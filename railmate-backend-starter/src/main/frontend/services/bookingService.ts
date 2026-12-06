import { apiFetch } from "./apiService";
import type { BookingDetails } from "../types/BookingDetails";
import type {
    BookingCreationResult,
    BookingPreparation,
    BookingRequest,
} from "../types/BookingRequest";
import type {
    CancellationPreparation,
    CancellationResult
} from "../types/BookingCancellation";

async function readError(response: Response): Promise<string> {
    const body = await response.text();
    if (!body) return `Request failed (${response.status})`;
    try {
        const parsed = JSON.parse(body);
        return parsed.message ?? parsed.detail ?? body;
    } catch {
        return body;
    }
}

export async function prepareBooking(
    request: Omit<BookingRequest, "userId">
): Promise<BookingPreparation> {
    const response = await apiFetch("/api/bookings/prepare", {
        method: "POST",
        body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error(await readError(response));
    return response.json();
}

export async function confirmBooking(
    confirmationToken: string
): Promise<BookingCreationResult> {
    const response = await apiFetch("/api/bookings/confirm", {
        method: "POST",
        body: JSON.stringify({ confirmationToken }),
    });
    if (!response.ok) throw new Error(await readError(response));
    return response.json();
}

export async function getBookingDetails(bookingId: number): Promise<BookingDetails> {
    const response = await apiFetch(`/api/bookings/${bookingId}`);
    if (!response.ok) throw new Error(await readError(response));
    return response.json();
}

interface UserBookingSummary {
    bookingId: number;
}

export async function getMyBookings(): Promise<BookingDetails[]> {
    const response = await apiFetch("/api/bookings");

    if (!response.ok) {
        throw new Error(await readError(response));
    }

    return response.json();
}

export async function requestCancellation(
    bookingId: number
): Promise<CancellationPreparation> {

    const response = await apiFetch(
        `/api/bookings/${bookingId}/cancellation-request`,
        { method: "POST" }
    );

    if (!response.ok) {
        throw new Error(await readError(response));
    }

    return response.json();
}

export async function confirmCancellation(
    confirmationToken: string
): Promise<CancellationResult> {

    const response = await apiFetch("/api/bookings/cancel", {
        method: "POST",
        body: JSON.stringify({ confirmationToken }),
    });

    if (!response.ok) {
        throw new Error(await readError(response));
    }

    return response.json();
}



