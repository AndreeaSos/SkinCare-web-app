package com.skincare.diary.dto;

import lombok.*;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class RoutineProductDTO {
    private Long id;
    private Long routineId;
    private Long productId;
    private String productName;
    private String brand;
    private Integer stepOrder;
    private String notes;

}