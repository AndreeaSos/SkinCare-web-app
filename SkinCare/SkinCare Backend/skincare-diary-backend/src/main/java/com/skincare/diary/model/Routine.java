package com.skincare.diary.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "Routines")
public class Routine {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "time_of_day", length = 20)
    private String timeOfDay; // "morning", "evening", "weekly"

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

}