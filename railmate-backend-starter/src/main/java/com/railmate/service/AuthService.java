
    package com.railmate.service;

    import com.railmate.dto.LoginRequest;
    import com.railmate.dto.LoginResponse;
    import com.railmate.dto.RegisterRequest;
    import com.railmate.entity.User;
    import com.railmate.repository.UserRepository;
    import org.springframework.security.crypto.password.PasswordEncoder;
    import org.springframework.stereotype.Service;
    import org.springframework.transaction.annotation.Transactional;
    import com.railmate.security.JwtService;
    import com.railmate.entity.Role;

    @Service
    public class AuthService {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtService jwtService;

        public AuthService(
                UserRepository userRepository,
                PasswordEncoder passwordEncoder,
                JwtService jwtService
        ) {
            this.userRepository = userRepository;
            this.passwordEncoder = passwordEncoder;
            this.jwtService = jwtService;
        }

        @Transactional
        public User register(RegisterRequest request) {

            if (userRepository.existsByEmail(request.getEmail())) {
                throw new IllegalArgumentException(
                        "Email is already registered"
                );
            }

            User user = new User();

            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setPhone(request.getPhone());
            user.setRole(Role.USER);

            // Never store the raw password.
            user.setPassword(
                    passwordEncoder.encode(request.getPassword())
            );

            return userRepository.save(user);
        }


        @Transactional(readOnly = true)
        public LoginResponse login(LoginRequest request) {

            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Invalid email or password"
                    ));

            if (!passwordEncoder.matches(
                    request.getPassword(),
                    user.getPassword()
            )) {
                throw new IllegalArgumentException(
                        "Invalid email or password"
                );
            }

            String token = jwtService.generateToken(user);

            return new LoginResponse(
                    user.getId(),
                    user.getName(),
                    user.getEmail(),
                    "Login successful",
                    token,
                    user.getRole().name()
            );
        }

    }
