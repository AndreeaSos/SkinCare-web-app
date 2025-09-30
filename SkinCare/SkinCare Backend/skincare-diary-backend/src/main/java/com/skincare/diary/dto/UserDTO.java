package com.skincare.diary.dto;

import lombok.*;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private String password;
    private String profilePicture;
    private String skinType;
    private String skinConcerns;
}