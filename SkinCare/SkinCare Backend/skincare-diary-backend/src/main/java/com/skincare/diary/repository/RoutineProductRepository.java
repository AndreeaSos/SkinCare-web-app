package com.skincare.diary.repository;

import com.skincare.diary.model.RoutineProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoutineProductRepository extends JpaRepository<RoutineProduct, Long> {

    List<RoutineProduct> findByRoutineIdOrderByStepOrder(Long routineId);

    void deleteByRoutineId(Long routineId);
}