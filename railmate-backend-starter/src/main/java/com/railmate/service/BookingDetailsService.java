package com.railmate.service;

import com.railmate.dto.BookingDetailsResponse;
import com.railmate.dto.PassengerDetailsResponse;
import com.railmate.entity.Booking;
import com.railmate.entity.Passenger;
import com.railmate.entity.Ticket;
import com.railmate.repository.BookingRepository;
import com.railmate.repository.PassengerRepository;
import com.railmate.repository.TicketRepository;
import org.springframework.stereotype.Service;
import com.railmate.entity.User;
import com.railmate.entity.Role;

import java.util.List;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingDetailsService {

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final PassengerRepository passengerRepository;

    public BookingDetailsService(
            BookingRepository bookingRepository,
            TicketRepository ticketRepository,
            PassengerRepository passengerRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.ticketRepository = ticketRepository;
        this.passengerRepository = passengerRepository;
    }

    @Transactional(readOnly = true)
    public BookingDetailsResponse getBookingDetails(Long bookingId, Long userId) {

        Booking booking = bookingRepository
                .findByIdAndUser_Id(bookingId, userId)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found")
                );

        return buildBookingDetailsResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingDetailsResponse> getAllBookingDetails(Long userId) {
        return bookingRepository.findByUser_Id(userId)
                .stream()
                .map(booking -> getBookingDetails(booking.getId(), userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingDetailsResponse getBookingDetails(Long bookingId, User user) {

        Booking booking;

        if (user.getRole() == Role.ADMIN || user.getRole() == Role.SUPPORT) {
            booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() ->
                            new RuntimeException("Booking not found")
                    );
        } else {
            booking = bookingRepository
                    .findByIdAndUser_Id(bookingId, user.getId())
                    .orElseThrow(() ->
                            new RuntimeException("Booking not found")
                    );
        }

        return buildBookingDetailsResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingDetailsResponse> getAllBookingDetails(User user) {

        List<Booking> bookings;

        if (user.getRole() == Role.ADMIN || user.getRole() == Role.SUPPORT) {
            bookings = bookingRepository.findAll();
        } else {
            bookings = bookingRepository.findByUser_Id(user.getId());
        }

        return bookings.stream()
                .map(this::buildBookingDetailsResponse)
                .toList();
    }

    private BookingDetailsResponse buildBookingDetailsResponse(Booking booking) {

        Long bookingId = booking.getId();

        Ticket ticket = ticketRepository.findByBooking_Id(bookingId)
                .orElseThrow(() ->
                        new RuntimeException("Ticket not found for booking ID: " + bookingId)
                );

        List<PassengerDetailsResponse> passengers =
                passengerRepository.findByBooking_Id(bookingId)
                        .stream()
                        .map(passenger -> new PassengerDetailsResponse(
                                passenger.getName(),
                                passenger.getAge(),
                                passenger.getGender(),
                                passenger.getSeatNumber()
                        ))
                        .toList();

        return new BookingDetailsResponse(
                booking.getId(),
                ticket.getPnr(),
                ticket.getStatus(),
                ticket.getIssuedAt(),
                booking.getTrain().getTrainNumber(),
                booking.getTrain().getName(),
                booking.getFromStation().getCode(),
                booking.getFromStation().getName(),
                booking.getToStation().getCode(),
                booking.getToStation().getName(),
                booking.getJourneyDate(),
                booking.getStatus(),
                booking.getTotalFare(),
                passengers
        );
    }

}