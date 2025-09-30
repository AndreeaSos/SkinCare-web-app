package com.skincare.diary.controller;

import com.skincare.diary.dto.WishlistDTO;
import com.skincare.diary.service.WishlistService;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Setter
@Getter
@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<List<WishlistDTO>> getAllWishlistItems() {
        return ResponseEntity.ok(wishlistService.getAllWishlistItems());
    }

    @GetMapping("/{id}")
    public ResponseEntity<WishlistDTO> getWishlistItemById(@PathVariable Long id) {
        return ResponseEntity.ok(wishlistService.getWishlistItemById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<WishlistDTO>> getWishlistItemsByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(wishlistService.getWishlistItemsByUser(userId));
    }

    @PostMapping
    public ResponseEntity<WishlistDTO> createWishlistItem(@RequestBody WishlistDTO wishlistDTO) {
        return new ResponseEntity<>(wishlistService.createWishlistItem(wishlistDTO), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<WishlistDTO> updateWishlistItem(@PathVariable Long id, @RequestBody WishlistDTO wishlistDTO) {
        return ResponseEntity.ok(wishlistService.updateWishlistItem(id, wishlistDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWishlistItem(@PathVariable Long id) {
        wishlistService.deleteWishlistItem(id);
        return ResponseEntity.noContent().build();
    }

}