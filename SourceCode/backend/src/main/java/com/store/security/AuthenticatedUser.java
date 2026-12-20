package com.store.security;

public record AuthenticatedUser(Long id, String firebaseUid, String email, String role) {
}
