package com.skincare.diary.service;

import com.skincare.diary.dto.WishlistDTO;
import com.skincare.diary.exception.ResourceNotFoundException;
import com.skincare.diary.model.User;
import com.skincare.diary.model.Wishlist;
import com.skincare.diary.repository.UserRepository;
import com.skincare.diary.repository.WishlistRepository;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Setter
@Getter
@Service
public class WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private UserRepository userRepository;

    public List<WishlistDTO> getAllWishlistItems() {
        return wishlistRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public WishlistDTO getWishlistItemById(Long id) {
        Wishlist item = wishlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found with id: " + id));
        return convertToDTO(item);
    }

    public List<WishlistDTO> getWishlistItemsByUser(Long userId) {
        return wishlistRepository.findByUserIdOrderByPriorityDesc(userId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public WishlistDTO createWishlistItem(WishlistDTO wishlistDTO) {
        System.out.println("=== CREATING WISHLIST ITEM ===");
        System.out.println("User ID: " + wishlistDTO.getUserId());
        System.out.println("Product Name: " + wishlistDTO.getProductName());
        System.out.println("Priority: " + wishlistDTO.getPriority());

        try {
            // Verify if user exists
            if (!userRepository.existsById(wishlistDTO.getUserId())) {
                throw new ResourceNotFoundException("User not found with id: " + wishlistDTO.getUserId());
            }

            wishlistDTO.setId(null); // Ensure ID is null for new items
            Wishlist item = convertToEntity(wishlistDTO);
            System.out.println("Entity converted successfully");

            Wishlist savedItem = wishlistRepository.save(item);
            System.out.println("Wishlist item saved with ID: " + savedItem.getId());

            return convertToDTO(savedItem);
        } catch (Exception e) {
            System.err.println("Error creating wishlist item: " + e.getMessage());
            throw e;
        }
    }

    @Transactional
    public WishlistDTO updateWishlistItem(Long id, WishlistDTO wishlistDTO) {
        System.out.println("=== UPDATING WISHLIST ITEM ===");
        System.out.println("Item ID: " + id);
        System.out.println("User ID: " + wishlistDTO.getUserId());

        if (!wishlistRepository.existsById(id)) {
            throw new ResourceNotFoundException("Wishlist item not found with id: " + id);
        }

        try {
            Wishlist item = convertToEntity(wishlistDTO);
            item.setId(id);
            Wishlist updatedItem = wishlistRepository.save(item);
            System.out.println("Wishlist item updated successfully");

            return convertToDTO(updatedItem);
        } catch (Exception e) {
            System.err.println("Error updating wishlist item: " + e.getMessage());
            throw e;
        }
    }

    @Transactional
    public void deleteWishlistItem(Long id) {
        System.out.println("=== DELETING WISHLIST ITEM ===");
        System.out.println("Item ID: " + id);

        if (!wishlistRepository.existsById(id)) {
            throw new ResourceNotFoundException("Wishlist item not found with id: " + id);
        }

        try {
            wishlistRepository.deleteById(id);
            System.out.println("Wishlist item deleted successfully");
        } catch (Exception e) {
            System.err.println("Error deleting wishlist item: " + e.getMessage());
            throw e;
        }
    }

    private WishlistDTO convertToDTO(Wishlist item) {
        WishlistDTO dto = new WishlistDTO();
        dto.setId(item.getId());
        dto.setUserId(item.getUser().getId());
        dto.setProductName(item.getProductName());
        dto.setBrand(item.getBrand());
        dto.setPrice(item.getPrice());
        dto.setPriority(item.getPriority());
        dto.setReasons(item.getReasons());
        dto.setImageUrl(item.getImageUrl());
        return dto;
    }

    private Wishlist convertToEntity(WishlistDTO dto) {
        System.out.println("Converting DTO to Entity...");
        System.out.println("DTO User ID: " + dto.getUserId());

        Wishlist item = new Wishlist();

        if (dto.getId() != null) {
            item.setId(dto.getId());
        }

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + dto.getUserId()));
        item.setUser(user);
        System.out.println("User found: " + user.getId());

        item.setProductName(dto.getProductName());
        item.setBrand(dto.getBrand());
        item.setPrice(dto.getPrice());
        item.setPriority(dto.getPriority());
        item.setReasons(dto.getReasons());
        item.setImageUrl(dto.getImageUrl());
        item.setCreatedAt(LocalDateTime.now());

        System.out.println("Entity conversion completed");
        return item;
    }

}