package com.skincare.diary.dto;

import lombok.*;

import java.math.BigDecimal;
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class WishlistDTO {
    private Long id;
    private Long userId;
    private String productName;
    private String brand;
    private BigDecimal price;
    private Integer priority;
    private String reasons;
    private String imageUrl;
}