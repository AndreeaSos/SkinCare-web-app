package com.skincare.diary.service;

import com.skincare.diary.dto.ProductDTO;
import com.skincare.diary.exception.ResourceNotFoundException;
import com.skincare.diary.model.Product;
import com.skincare.diary.model.ProductCategory;
import com.skincare.diary.model.User;
import com.skincare.diary.repository.ProductCategoryRepository;
import com.skincare.diary.repository.ProductRepository;
import com.skincare.diary.repository.UserRepository;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Setter
@Getter
@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductCategoryRepository categoryRepository;

    public List<ProductDTO> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ProductDTO getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return convertToDTO(product);
    }

    public List<ProductDTO> getProductsByUser(Long userId) {
        List<Product> products = productRepository.findByUserId(userId);
        return products.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ProductDTO> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryId(categoryId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ProductDTO> getExpiringProducts(Long userId) {
        LocalDate thirtyDaysFromNow = LocalDate.now().plusDays(30);
        return productRepository.findByUserIdAndExpiryDateBefore(userId, thirtyDaysFromNow).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public ProductDTO createProduct(ProductDTO productDTO) {
        Product product = convertToEntity(productDTO);
        Product savedProduct = productRepository.save(product);
        return convertToDTO(savedProduct);
    }

    public ProductDTO updateProduct(Long id, ProductDTO productDTO) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }

        Product product = convertToEntity(productDTO);
        product.setId(id);
        Product updatedProduct = productRepository.save(product);
        return convertToDTO(updatedProduct);
    }

    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }

    public ProductDTO convertToDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getId());
        dto.setUserId(product.getUser().getId());
        dto.setCategoryId(product.getCategory().getId());
        dto.setCategoryName(product.getCategory().getName());
        dto.setName(product.getName());
        dto.setBrand(product.getBrand());
        dto.setPrice(product.getPrice());
        dto.setPurchaseDate(product.getPurchaseDate());
        dto.setExpiryDate(product.getExpiryDate());
        dto.setImageUrl(product.getImageUrl());
        dto.setIngredients(product.getIngredients());
        dto.setNotes(product.getNotes());
        dto.setRating(product.getRating());
        dto.setIsFavorite(product.getIsFavorite());
        return dto;
    }

    public Product convertToEntity(ProductDTO dto) {
        Product product = new Product();
        product.setId(dto.getId());

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + dto.getUserId()));
        product.setUser(user);

        ProductCategory category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));
        product.setCategory(category);

        product.setName(dto.getName());
        product.setBrand(dto.getBrand());
        product.setPrice(dto.getPrice());
        product.setPurchaseDate(dto.getPurchaseDate());
        product.setExpiryDate(dto.getExpiryDate());
        product.setImageUrl(dto.getImageUrl());
        product.setIngredients(dto.getIngredients());
        product.setNotes(dto.getNotes());
        product.setRating(dto.getRating());
        product.setIsFavorite(dto.getIsFavorite());
        return product;
    }

}