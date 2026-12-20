package com.store.dto;

import com.store.entity.ProductQuestion;
import com.store.entity.User;

import java.time.LocalDateTime;

public record QuestionResponse(
        Long id,
        Long productId,
        String productTitle,
        Long userId,
        String displayName,
        String questionText,
        String answerText,
        String answeredBy,
        LocalDateTime createdAt,
        LocalDateTime answeredAt
) {
    public static QuestionResponse from(ProductQuestion question) {
        String name = question.getUser().getDisplayName();
        return new QuestionResponse(question.getId(), question.getProduct().getId(),
                question.getProduct().getTitle(), question.getUser().getId(),
                name == null || name.isBlank() ? question.getUser().getEmail() : name,
                question.getQuestionText(), question.getAnswerText(),
                question.getAnsweredBy() == null ? null : displayName(question.getAnsweredBy()),
                question.getCreatedAt(), question.getAnsweredAt());
    }

    private static String displayName(User user) {
        String name = user.getDisplayName();
        return name == null || name.isBlank() ? user.getEmail() : name;
    }
}
