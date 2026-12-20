package com.store.dto;

import com.store.entity.OrderItem;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long productId,
        String productTitle,
        int quantity,
        BigDecimal unitPrice,
        String digitalKey
) {
    public static OrderItemResponse from(OrderItem item) {
        return new OrderItemResponse(item.getProduct().getId(), item.getProduct().getTitle(),
                item.getQuantity(), item.getUnitPrice(), item.getDigitalKey());
    }
}
