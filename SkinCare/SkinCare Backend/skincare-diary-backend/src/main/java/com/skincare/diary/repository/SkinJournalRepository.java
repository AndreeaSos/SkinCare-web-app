/*package com.skincare.diary.repository;

import com.skincare.diary.model.SkinJournal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SkinJournalRepository extends JpaRepository<SkinJournal, Long> {
    List<SkinJournal> findByUserId(Long userId);
    List<SkinJournal> findByUserIdOrderByEntryDateDesc(Long userId);
    Optional<SkinJournal> findByUserIdAndEntryDate(Long userId, LocalDate entryDate);
}*/

package com.skincare.diary.repository;

import com.skincare.diary.model.SkinJournal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SkinJournalRepository extends JpaRepository<SkinJournal, Long> {
    List<SkinJournal> findByUserIdOrderByEntryDateDesc(Long userId);
}