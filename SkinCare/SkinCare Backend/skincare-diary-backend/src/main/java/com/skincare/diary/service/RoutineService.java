package com.skincare.diary.service;

import com.skincare.diary.dto.RoutineDTO;
import com.skincare.diary.dto.RoutineProductDTO;
import com.skincare.diary.exception.ResourceNotFoundException;
import com.skincare.diary.model.Product;
import com.skincare.diary.model.Routine;
import com.skincare.diary.model.RoutineProduct;
import com.skincare.diary.model.User;
import com.skincare.diary.repository.ProductRepository;
import com.skincare.diary.repository.RoutineProductRepository;
import com.skincare.diary.repository.RoutineRepository;
import com.skincare.diary.repository.UserRepository;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Setter
@Getter
@Service
public class RoutineService {

    @Autowired
    private RoutineRepository routineRepository;

    @Autowired
    private RoutineProductRepository routineProductRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<RoutineDTO> getAllRoutines() {
        return routineRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public RoutineDTO getRoutineById(Long id) {
        Routine routine = routineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Routine not found with id: " + id));
        return convertToDTO(routine);
    }

    public List<RoutineDTO> getRoutinesByUser(Long userId) {

        System.out.println("RoutineService: Searching for routines from user with ID: " + userId);

        List<Routine> routines = routineRepository.findByUserId(userId);
        System.out.println("RoutineService: Found " + routines.size() + " routines");

        List<RoutineDTO> dtos = routines.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        System.out.println("RoutineService: Converted " + dtos.size() + " DTOs");
        return dtos;
    }

    public List<RoutineDTO> getRoutinesByUserAndTimeOfDay(Long userId, String timeOfDay) {
        return routineRepository.findByUserIdAndTimeOfDay(userId, timeOfDay).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public RoutineDTO createRoutine(RoutineDTO routineDTO) {
        // Saves the routine
        Routine routine = new Routine();
        User user = userRepository.findById(routineDTO.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + routineDTO.getUserId()));
        routine.setUser(user);
        routine.setName(routineDTO.getName());
        routine.setTimeOfDay(routineDTO.getTimeOfDay());

        Routine savedRoutine = routineRepository.save(routine);

        // Saves the products from the routine
        if (routineDTO.getProducts() != null && !routineDTO.getProducts().isEmpty()) {
            for (RoutineProductDTO productDTO : routineDTO.getProducts()) {
                RoutineProduct routineProduct = new RoutineProduct();
                routineProduct.setRoutine(savedRoutine);

                Product product = productRepository.findById(productDTO.getProductId())
                        .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productDTO.getProductId()));
                routineProduct.setProduct(product);
                routineProduct.setStepOrder(productDTO.getStepOrder());
                routineProduct.setNotes(productDTO.getNotes());

                routineProductRepository.save(routineProduct);
            }
        }

        return getRoutineById(savedRoutine.getId());
    }

    @Transactional
    public RoutineDTO updateRoutine(Long id, RoutineDTO routineDTO) {
        // Update routine
        Routine routine = routineRepository
                .findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Routine with id " + id + " not found"));

        routine.setName(routineDTO.getName());
        routine.setTimeOfDay(routineDTO.getTimeOfDay());
        routineRepository.save(routine);


        routineProductRepository.deleteByRoutineId(id);

        // Add new products
        if (routineDTO.getProducts() != null && !routineDTO.getProducts().isEmpty()) {
            for (RoutineProductDTO productDTO : routineDTO.getProducts()) {
                RoutineProduct routineProduct = new RoutineProduct();
                routineProduct.setRoutine(routine);

                Product product = productRepository.findById(productDTO.getProductId())
                        .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productDTO.getProductId()));
                routineProduct.setProduct(product);
                routineProduct.setStepOrder(productDTO.getStepOrder());
                routineProduct.setNotes(productDTO.getNotes());

                routineProductRepository.save(routineProduct);
            }
        }

        return getRoutineById(id);
    }

    @Transactional
    public void deleteRoutine(Long id) {
        if (!routineRepository.existsById(id)) {
            throw new ResourceNotFoundException("Routine not found with id: " + id);
        }

        routineProductRepository.deleteByRoutineId(id);

        routineRepository.deleteById(id);
    }

    private RoutineDTO convertToDTO(Routine routine) {

        System.out.println("RoutineService: Convertire la DTO pentru rutina: " + routine.getId());

        RoutineDTO dto = new RoutineDTO();
        dto.setId(routine.getId());
        dto.setUserId(routine.getUser().getId());
        dto.setName(routine.getName());
        dto.setTimeOfDay(routine.getTimeOfDay());

        // Gets the product of the routine
        List<RoutineProduct> routineProducts = routineProductRepository.findByRoutineIdOrderByStepOrder(routine.getId());
        System.out.println("RoutineService: Found " + routineProducts.size() + " products for routine " + routine.getId());

        List<RoutineProductDTO> productDTOs = new ArrayList<>();

        for (RoutineProduct rp : routineProducts) {
            System.out.println("RoutineProduct: ID=" + rp.getId() + ", StepOrder=" + rp.getStepOrder());

            RoutineProductDTO rpDTO = new RoutineProductDTO();
            rpDTO.setId(rp.getId());
            rpDTO.setRoutineId(rp.getRoutine().getId());

            if (rp.getProduct() != null) {
                rpDTO.setProductId(rp.getProduct().getId());
                rpDTO.setProductName(rp.getProduct().getName());
                rpDTO.setBrand(rp.getProduct().getBrand());
                System.out.println("  Product: ID=" + rp.getProduct().getId() + ", Name=" + rp.getProduct().getName());
            } else {
                System.out.println("  WARNING! Null product for RoutineProduct: " + rp.getId());
            }

            rpDTO.setStepOrder(rp.getStepOrder());
            rpDTO.setNotes(rp.getNotes());
            productDTOs.add(rpDTO);
        }

        dto.setProducts(productDTOs);
        return dto;
    }

}