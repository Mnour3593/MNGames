package com.store.dto;

import jakarta.validation.constraints.NotBlank;

public record QuestionCreateRequest(@NotBlank String questionText) {
}
