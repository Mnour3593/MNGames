package com.store.dto;

import com.store.entity.Product;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductResponse(
        Long id,
        String title,
        String description,
        String category,
        BigDecimal price,
        int stockQuantity,
        String imageUrl,
        LocalDateTime createdAt
) {
    public static ProductResponse from(Product product) {
        return new ProductResponse(product.getId(), product.getTitle(), product.getDescription(),
                product.getCategory(), product.getPrice(), product.getStockQuantity(),
                product.getImageUrl(), product.getCreatedAt());
    }
}
