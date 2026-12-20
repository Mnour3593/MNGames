package com.store.controller;

import com.store.dto.QuestionCreateRequest;
import com.store.dto.QuestionResponse;
import com.store.security.AuthenticatedUser;
import com.store.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products/{productId}/questions")
public class QuestionController {
    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping
    public List<QuestionResponse> getQuestions(@PathVariable Long productId) {
        return questionService.getForProduct(productId);
    }

    @PostMapping
    public QuestionResponse askQuestion(@PathVariable Long productId,
                                        @AuthenticationPrincipal AuthenticatedUser user,
                                        @Valid @RequestBody QuestionCreateRequest request) {
        return questionService.ask(productId, user.id(), request.questionText());
    }
}
