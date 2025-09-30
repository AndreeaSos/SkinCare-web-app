package com.skincare.diary.dto;

import lombok.*;

import java.time.LocalDate;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class JournalDTO {
    private Long id;
    private Long userId;
    private LocalDate entryDate;
    private String skinCondition;
    private String concerns;
    private String improvements;
    private String selfieUrl;
    private String notes;
}