package com.store.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ProductCreateRequest(
        @NotBlank String title,
        String description,
        @NotBlank String category,
        @NotNull @DecimalMin(value = "0.01") BigDecimal price,
        @NotNull @Min(0) Integer stockQuantity,
        String imageUrl,
        String platform,
        String genre,
        LocalDate releaseDate,
        BigDecimal rating,
        String bgImageUrl,
        String screenshots,
        String trailerUrl
) {
}
