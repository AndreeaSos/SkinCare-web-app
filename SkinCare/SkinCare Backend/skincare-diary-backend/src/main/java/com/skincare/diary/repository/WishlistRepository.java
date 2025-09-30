package com.skincare.diary.repository;

import com.skincare.diary.model.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {


    List<Wishlist> findByUserIdOrderByPriorityDesc(Long userId);
}