package com.store.controller;

import com.store.dto.OrderLineRequest;
import com.store.dto.OrderResponse;
import com.store.security.AuthenticatedUser;
import com.store.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public OrderResponse createOrder(@AuthenticationPrincipal AuthenticatedUser user,
                                     @Valid @RequestBody List<@Valid OrderLineRequest> items) {
        return orderService.createOrder(user.id(), items);
    }

    @GetMapping("/my")
    public List<OrderResponse> getMyOrders(@AuthenticationPrincipal AuthenticatedUser user) {
        return orderService.getOrdersForUser(user.id());
    }
}
