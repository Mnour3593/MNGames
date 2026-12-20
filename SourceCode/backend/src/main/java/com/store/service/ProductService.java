package com.store.service;

import com.store.dto.ProductCreateRequest;
import com.store.dto.ProductResponse;
import com.store.entity.Product;
import com.store.exception.BadRequestException;
import com.store.exception.ResourceNotFoundException;
import com.store.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class ProductService {
    private static final Set<String> CATEGORIES = Set.of(
            "DIGITAL_GAME", "DIGITAL_KEY", "PHYSICAL_GAME", "CONSOLE", "CONTROLLER", "ACCESSORY", "COLLECTIBLE"
    );

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getProducts(String category, String search) {
        String normalizedCategory = category == null || category.isBlank() ? null : category.trim().toUpperCase();
        String normalizedSearch = search == null ? "" : search.trim().toLowerCase();
        return productRepository.findAll().stream()
                .filter(product -> normalizedCategory == null || product.getCategory().equalsIgnoreCase(normalizedCategory))
                .filter(product -> normalizedSearch.isEmpty()
                        || product.getTitle().toLowerCase().contains(normalizedSearch)
                        || (product.getDescription() != null && product.getDescription().toLowerCase().contains(normalizedSearch)))
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getProduct(Long id) {
        return ProductResponse.from(findProduct(id));
    }

    @Transactional
    public ProductResponse create(ProductCreateRequest request) {
        String category = request.category().trim().toUpperCase();
        if (!CATEGORIES.contains(category)) {
            throw new BadRequestException("Unsupported product category: " + request.category());
        }
        Product product = new Product(request.title().trim(), request.description(), category,
                request.price(), request.stockQuantity(), request.imageUrl());
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateStock(Long productId, int stockQuantity) {
        Product product = findProduct(productId);
        product.setStockQuantity(stockQuantity);
        return ProductResponse.from(product);
    }

    @Transactional(readOnly = true)
    public Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + id + " not found"));
    }
}
