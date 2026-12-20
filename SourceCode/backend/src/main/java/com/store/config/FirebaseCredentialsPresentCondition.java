package com.store.config;

import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.core.type.AnnotatedTypeMetadata;

import java.nio.file.Files;
import java.nio.file.Path;

public class FirebaseCredentialsPresentCondition implements Condition {
    @Override
    public boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
        String credentialsPath = context.getEnvironment().getProperty(
                "firebase.credentials.path", "firebase-service-account.json");
        return Files.isRegularFile(Path.of(credentialsPath));
    }
}
