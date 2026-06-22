package com.footballnews.dto;

import lombok.Data;
import lombok.AllArgsConstructor;

public class AuthDto {

    @Data
    public static class LoginRequest {
        private String username;
        private String password;
    }

    @Data
    @AllArgsConstructor
    public static class LoginResponse {
        private String token;
        private String role;
        private String username;
    }

    @Data
    @AllArgsConstructor
    public static class GuestResponse {
        private String token;
        private String role;
        private String username;
    }
}
