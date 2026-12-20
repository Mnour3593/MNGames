package com.store.security;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.store.dto.ErrorResponse;
import com.store.entity.User;
import com.store.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

public class FirebaseAuthFilter extends OncePerRequestFilter {
    private static final Logger logger = LoggerFactory.getLogger(FirebaseAuthFilter.class);

    private final FirebaseAuth firebaseAuth;
    private final UserService userService;
    private final ObjectMapper objectMapper;

    public FirebaseAuthFilter(ObjectProvider<FirebaseAuth> firebaseAuthProvider,
                              UserService userService, ObjectMapper objectMapper) {
        this.firebaseAuth = firebaseAuthProvider.getIfAvailable();
        this.userService = userService;
        this.objectMapper = objectMapper;
        if (firebaseAuth == null) {
            logger.warn("Firebase credentials were not found; configure firebase.credentials.path to enable authenticated API requests");
        }
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        if (firebaseAuth == null) {
            writeError(response, HttpServletResponse.SC_SERVICE_UNAVAILABLE,
                    "Firebase credentials are not configured on the backend");
            return;
        }

        try {
            FirebaseToken token = firebaseAuth.verifyIdToken(authorization.substring("Bearer ".length()));
            String email = token.getEmail();
            if (email == null || email.isBlank()) {
                writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "Firebase token has no verified email");
                return;
            }
            User user = userService.sync(token.getUid(), email, token.getName());
            AuthenticatedUser principal = new AuthenticatedUser(user.getId(), user.getFirebaseUid(),
                    user.getEmail(), user.getRole());
            var authentication = new UsernamePasswordAuthenticationToken(
                    principal, null, List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole())));
            SecurityContextHolder.getContext().setAuthentication(authentication);
            chain.doFilter(request, response);
        } catch (FirebaseAuthException exception) {
            SecurityContextHolder.clearContext();
            writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "Invalid or expired Firebase ID token");
        }
    }

    private void writeError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(), ErrorResponse.of(message));
    }
}
