package com.store.dto;

import com.store.entity.Product;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ProductResponse(
        Long id,
        String title,
        String description,
        String category,
        BigDecimal price,
        int stockQuantity,
        String imageUrl,
        String platform,
        String genre,
        LocalDate releaseDate,
        BigDecimal rating,
        String bgImageUrl,
        String screenshots,
        String trailerUrl,
        LocalDateTime createdAt
) {
    public static ProductResponse from(Product product) {
        return new ProductResponse(product.getId(), product.getTitle(), product.getDescription(),
                product.getCategory(), product.getPrice(), product.getStockQuantity(),
                product.getImageUrl(), product.getPlatform(), product.getGenre(), product.getReleaseDate(),
                product.getRating(), product.getBgImageUrl(), product.getScreenshots(), product.getTrailerUrl(),
                product.getCreatedAt());
    }
}
