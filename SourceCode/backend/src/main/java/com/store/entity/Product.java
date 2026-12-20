package com.store.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 32)
    private String category;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "stock_quantity", nullable = false)
    private int stockQuantity;

    @Column(name = "image_url", length = 2048)
    private String imageUrl;

    @Column(length = 60)
    private String platform;

    @Column(length = 60)
    private String genre;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    @Column(precision = 3, scale = 1)
    private BigDecimal rating;

    @Column(name = "bg_image_url", length = 500)
    private String bgImageUrl;

    @Column(columnDefinition = "TEXT")
    private String screenshots;

    @Column(name = "trailer_url", length = 500)
    private String trailerUrl;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected Product() {
    }

    public Product(String title, String description, String category, BigDecimal price, int stockQuantity,
                   String imageUrl, String platform, String genre, LocalDate releaseDate, BigDecimal rating,
                   String bgImageUrl, String screenshots, String trailerUrl) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.price = price;
        this.stockQuantity = stockQuantity;
        this.imageUrl = imageUrl;
        this.platform = platform;
        this.genre = genre;
        this.releaseDate = releaseDate;
        this.rating = rating;
        this.bgImageUrl = bgImageUrl;
        this.screenshots = screenshots;
        this.trailerUrl = trailerUrl;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getCategory() {
        return category;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public int getStockQuantity() {
        return stockQuantity;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public String getPlatform() {
        return platform;
    }

    public String getGenre() {
        return genre;
    }

    public LocalDate getReleaseDate() {
        return releaseDate;
    }

    public BigDecimal getRating() {
        return rating;
    }

    public String getBgImageUrl() {
        return bgImageUrl;
    }

    public String getScreenshots() {
        return screenshots;
    }

    public String getTrailerUrl() {
        return trailerUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void decrementStock(int quantity) {
        this.stockQuantity -= quantity;
    }

    public void setStockQuantity(int stockQuantity) {
        this.stockQuantity = stockQuantity;
    }
}
