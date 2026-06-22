package com.footballnews.service;

import com.footballnews.dto.AuthDto;
import com.footballnews.entity.User;
import com.footballnews.repository.UserRepository;
import com.footballnews.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthDto.LoginResponse login(AuthDto.LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        String token = jwtService.generateToken(user.getUsername(), user.getRole().name());
        return new AuthDto.LoginResponse(token, user.getRole().name(), user.getUsername());
    }

    public AuthDto.GuestResponse loginAsGuest() {
        String guestUsername = "guest_" + System.currentTimeMillis();
        String token = jwtService.generateToken(guestUsername, "GUEST");
        return new AuthDto.GuestResponse(token, "GUEST", guestUsername);
    }
}
