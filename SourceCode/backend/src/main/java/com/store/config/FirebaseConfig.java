package com.store.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Conditional;
import org.springframework.context.annotation.Configuration;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.file.Path;

@Configuration
public class FirebaseConfig {
    @Bean
    @Conditional(FirebaseCredentialsPresentCondition.class)
    public FirebaseAuth firebaseAuth(@Value("${firebase.credentials.path}") String credentialsPath) throws IOException {
        FirebaseApp app;
        if (FirebaseApp.getApps().isEmpty()) {
            FirebaseOptions options;
            try (FileInputStream credentials = new FileInputStream(Path.of(credentialsPath).toFile())) {
                options = FirebaseOptions.builder()
                        .setCredentials(GoogleCredentials.fromStream(credentials))
                        .build();
            }
            app = FirebaseApp.initializeApp(options);
        } else {
            app = FirebaseApp.getInstance();
        }
        return FirebaseAuth.getInstance(app);
    }
}
