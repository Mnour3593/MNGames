package com.store.controller;

import com.store.dto.ProductCreateRequest;
import com.store.dto.ProductResponse;
import com.store.dto.QuestionAnswerRequest;
import com.store.dto.QuestionResponse;
import com.store.dto.StockUpdateRequest;
import com.store.security.AuthenticatedUser;
import com.store.service.ProductService;
import com.store.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final ProductService productService;
    private final QuestionService questionService;

    public AdminController(ProductService productService, QuestionService questionService) {
        this.productService = productService;
        this.questionService = questionService;
    }

    @PostMapping("/products")
    public ProductResponse createProduct(@Valid @RequestBody ProductCreateRequest request) {
        return productService.create(request);
    }

    @PatchMapping("/products/{id}/stock")
    public ProductResponse updateStock(@PathVariable Long id, @Valid @RequestBody StockUpdateRequest request) {
        return productService.updateStock(id, request.stockQuantity());
    }

    @GetMapping("/questions")
    public List<QuestionResponse> getQuestions() {
        return questionService.getAll();
    }

    @PatchMapping("/questions/{id}/answer")
    public QuestionResponse answerQuestion(@PathVariable Long id,
                                           @AuthenticationPrincipal AuthenticatedUser admin,
                                           @Valid @RequestBody QuestionAnswerRequest request) {
        return questionService.answer(id, admin.id(), request.answerText());
    }
}
