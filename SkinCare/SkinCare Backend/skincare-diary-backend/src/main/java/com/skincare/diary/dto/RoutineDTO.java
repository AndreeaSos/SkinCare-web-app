package com.skincare.diary.dto;

import lombok.*;

import java.util.List;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class RoutineDTO {
    private Long id;
    private Long userId;
    private String name;
    private String timeOfDay;
    private List<RoutineProductDTO> products;

}