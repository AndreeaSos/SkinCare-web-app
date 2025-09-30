package com.skincare.diary.config;

import com.skincare.diary.model.ProductCategory;
import com.skincare.diary.repository.ProductCategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private ProductCategoryRepository categoryRepository;

    @Override
    public void run(String... args) {
        // See if there are already categories in the database
        if (categoryRepository.count() == 0) {
            // If not, creates categories predefined
            List<ProductCategory> defaultCategories = Arrays.asList(
                    createCategory("Cleanser", "Products for cleansing the skin", "cleanser-icon"),
                    createCategory("Toner", "Toners and micellar waters", "toner-icon"),
                    createCategory("Serum", "Serums and treatments", "serum-icon"),
                    createCategory("Moisturizer", "Creams and moisturizers", "moisturizer-icon"),
                    createCategory("Sunscreen", "Solar protection", "sunscreen-icon")
            );

            // Save categories in database
            categoryRepository.saveAll(defaultCategories);

            System.out.println("Product categories successfully added");
        }
    }

    private ProductCategory createCategory(String name, String description, String icon) {
        ProductCategory category = new ProductCategory();
        category.setName(name);
        category.setDescription(description);
        category.setIcon(icon);
        return category;
    }
}