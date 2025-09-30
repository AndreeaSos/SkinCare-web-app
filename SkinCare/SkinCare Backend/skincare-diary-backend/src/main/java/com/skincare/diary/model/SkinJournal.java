package com.skincare.diary.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "SkinJournal")
public class SkinJournal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "entry_date", nullable = false)
    private LocalDate entryDate;

    @Column(name = "skin_condition", length = 100)
    private String skinCondition;

    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String concerns;

    @Column(columnDefinition = "NVARCHAR(MAX)")
    private String improvements;

    @Column(name = "selfie_url", columnDefinition = "NVARCHAR(MAX)")
    private String selfieUrl;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

}