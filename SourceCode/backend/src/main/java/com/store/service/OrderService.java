package com.store.service;

import com.store.dto.OrderLineRequest;
import com.store.dto.OrderResponse;
import com.store.entity.Order;
import com.store.entity.OrderItem;
import com.store.entity.Product;
import com.store.entity.User;
import com.store.exception.BadRequestException;
import com.store.exception.InsufficientStockException;
import com.store.exception.ResourceNotFoundException;
import com.store.repository.OrderRepository;
import com.store.repository.ProductRepository;
import com.store.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

@Service
public class OrderService {
    private static final String KEY_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse createOrder(Long userId, List<OrderLineRequest> requestedItems) {
        if (requestedItems == null || requestedItems.isEmpty()) {
            throw new BadRequestException("An order must contain at least one item");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User " + userId + " not found"));
        Order order = new Order(user, BigDecimal.ZERO);
        BigDecimal total = BigDecimal.ZERO;

        for (OrderLineRequest requestedItem : requestedItems) {
            if (requestedItem == null || requestedItem.productId() == null || requestedItem.quantity() <= 0) {
                throw new BadRequestException("Each order item must have a product ID and a positive quantity");
            }
            // Lock each product row until commit so concurrent checkouts cannot oversell stock.
            Product product = productRepository.findByIdForUpdate(requestedItem.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product " + requestedItem.productId() + " not found"));
            if (product.getStockQuantity() < requestedItem.quantity()) {
                throw new InsufficientStockException("Insufficient stock for product " + product.getId());
            }
            product.decrementStock(requestedItem.quantity());
            productRepository.save(product);

            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(requestedItem.quantity()));
            total = total.add(lineTotal);
            String digitalKey = isDigital(product.getCategory()) ? generateDigitalKey() : null;
            order.addItem(new OrderItem(product, requestedItem.quantity(), product.getPrice(), digitalKey));
        }

        order.setTotalAmount(total);
        order = orderRepository.save(order);
        return OrderResponse.from(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersForUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(OrderResponse::from)
                .toList();
    }

    private boolean isDigital(String category) {
        return "DIGITAL_KEY".equalsIgnoreCase(category) || "DIGITAL_GAME".equalsIgnoreCase(category);
    }

    private String generateDigitalKey() {
        return "GAME-" + randomSegment() + "-" + randomSegment() + "-" + randomSegment();
    }

    private String randomSegment() {
        StringBuilder segment = new StringBuilder(4);
        for (int i = 0; i < 4; i++) {
            segment.append(KEY_CHARACTERS.charAt(RANDOM.nextInt(KEY_CHARACTERS.length())));
        }
        return segment.toString();
    }
}
