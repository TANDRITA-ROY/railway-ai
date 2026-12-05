
package com.railmate.service;

import com.railmate.entity.Booking;
import com.railmate.entity.User;
import com.railmate.exception.ResourceNotFoundException;
import com.railmate.repository.BookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BookingService {

    private final BookingRepository repository;

    public BookingService(BookingRepository repository) {
        this.repository = repository;
    }

    public Booking create(Booking value, User user) {
        value.setId(null);

        // Always associate the booking with the authenticated user
        value.setUser(user);

        return repository.save(value);
    }

    @Transactional(readOnly = true)
    public List<Booking> findAll(Long userId) {
        return repository.findByUser_Id(userId);
    }

    @Transactional(readOnly = true)
    public Booking findById(Long id, Long userId) {
        return repository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Booking not found")
                );
    }

    public Booking update(Long id, Booking value, Long userId) {

        Booking existing = repository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Booking not found"));

        value.setId(existing.getId());

        // Do not allow the request to change booking ownership
        value.setUser(existing.getUser());

        return repository.save(value);
    }

    public void delete(Long id, Long userId) {

        Booking existing = repository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Booking not found"));

        repository.delete(existing);
    }
}
