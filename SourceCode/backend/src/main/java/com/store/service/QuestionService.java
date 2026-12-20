package com.store.service;

import com.store.dto.QuestionResponse;
import com.store.entity.Product;
import com.store.entity.ProductQuestion;
import com.store.entity.User;
import com.store.exception.ResourceNotFoundException;
import com.store.repository.ProductQuestionRepository;
import com.store.repository.ProductRepository;
import com.store.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class QuestionService {
    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public QuestionService(ProductQuestionRepository questionRepository, ProductRepository productRepository,
                           UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getForProduct(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product " + productId + " not found");
        }
        return questionRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(QuestionResponse::from)
                .toList();
    }

    @Transactional
    public QuestionResponse ask(Long productId, Long userId, String questionText) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + productId + " not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User " + userId + " not found"));
        return QuestionResponse.from(questionRepository.save(new ProductQuestion(product, user, questionText.trim())));
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getAll() {
        return questionRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(QuestionResponse::from)
                .toList();
    }

    @Transactional
    public QuestionResponse answer(Long questionId, Long adminId, String answerText) {
        ProductQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question " + questionId + " not found"));
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("User " + adminId + " not found"));
        question.answer(answerText.trim(), admin);
        return QuestionResponse.from(question);
    }
}
