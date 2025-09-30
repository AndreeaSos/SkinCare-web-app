package com.skincare.diary.model;

import jakarta.persistence.*;
import lombok.*;


@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "RoutineProducts")
public class RoutineProduct {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "routine_id")
    private Routine routine;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "step_order", nullable = false)
    private Integer stepOrder;

    @Column(length = 255)
    private String notes;

}