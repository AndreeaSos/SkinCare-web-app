package com.skincare.diary.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private Long id;
    private Long userId;
    private Long categoryId;
    private String categoryName;
    private String name;
    private String brand;
    private BigDecimal price;
    private LocalDate purchaseDate;
    private LocalDate expiryDate;
    private String imageUrl;
    private String ingredients;
    private String notes;
    private Integer rating;
    private Boolean isFavorite;

}