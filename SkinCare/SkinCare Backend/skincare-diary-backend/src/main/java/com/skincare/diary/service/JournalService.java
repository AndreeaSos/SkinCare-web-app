package com.skincare.diary.service;

import com.skincare.diary.dto.JournalDTO;
import com.skincare.diary.exception.ResourceNotFoundException;
import com.skincare.diary.model.SkinJournal;
import com.skincare.diary.model.User;
import com.skincare.diary.repository.SkinJournalRepository;
import com.skincare.diary.repository.UserRepository;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Setter
@Getter
@Service
public class JournalService {

    @Autowired
    private SkinJournalRepository journalRepository;

    @Autowired
    private UserRepository userRepository;

    public List<JournalDTO> getAllJournalEntries() {
        return journalRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public JournalDTO getJournalEntryById(Long id) {
        SkinJournal entry = journalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Journal entry not found with id: " + id));
        return convertToDTO(entry);
    }

    public List<JournalDTO> getJournalEntriesByUser(Long userId) {
        return journalRepository.findByUserIdOrderByEntryDateDesc(userId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public JournalDTO createJournalEntry(JournalDTO journalDTO) {
        System.out.println("=== CREATING JOURNAL ENTRY ===");
        System.out.println("User ID: " + journalDTO.getUserId());
        System.out.println("Entry Date: " + journalDTO.getEntryDate());
        System.out.println("Skin Condition: " + journalDTO.getSkinCondition());

        try {
            // See if user exists
            if (!userRepository.existsById(journalDTO.getUserId())) {
                throw new ResourceNotFoundException("User not found with id: " + journalDTO.getUserId());
            }

            SkinJournal entry = convertToEntity(journalDTO);
            System.out.println("Entity converted successfully");

            entry = journalRepository.save(entry);
            System.out.println("Entry saved with ID: " + entry.getId());

            return convertToDTO(entry);
        } catch (Exception e) {
            System.err.println("Error creating journal entry: " + e.getMessage());
            throw e;
        }
    }

    public JournalDTO updateJournalEntry(Long id, JournalDTO journalDTO) {
        if (!journalRepository.existsById(id)) {
            throw new ResourceNotFoundException("Journal entry not found with id: " + id);
        }

        SkinJournal entry = convertToEntity(journalDTO);
        entry.setId(id);
        SkinJournal updatedEntry = journalRepository.save(entry);
        return convertToDTO(updatedEntry);
    }

    public void deleteJournalEntry(Long id) {
        if (!journalRepository.existsById(id)) {
            throw new ResourceNotFoundException("Journal entry not found with id: " + id);
        }
        journalRepository.deleteById(id);
    }

    private JournalDTO convertToDTO(SkinJournal entry) {
        JournalDTO dto = new JournalDTO();
        dto.setId(entry.getId());
        dto.setUserId(entry.getUser().getId());
        dto.setEntryDate(entry.getEntryDate());
        dto.setSkinCondition(entry.getSkinCondition());
        dto.setConcerns(entry.getConcerns());
        dto.setImprovements(entry.getImprovements());
        dto.setSelfieUrl(entry.getSelfieUrl());
        dto.setNotes(entry.getNotes());
        return dto;
    }

    private SkinJournal convertToEntity(JournalDTO dto) {
        System.out.println("Converting DTO to Entity...");
        System.out.println("DTO User ID: " + dto.getUserId());

        SkinJournal entry = new SkinJournal();

        if (dto.getId() != null) {
            entry.setId(dto.getId());
        }

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + dto.getUserId()));
        entry.setUser(user);
        System.out.println("User found: " + user.getId());

        entry.setEntryDate(dto.getEntryDate());
        entry.setSkinCondition(dto.getSkinCondition());
        entry.setConcerns(dto.getConcerns());
        entry.setImprovements(dto.getImprovements());
        entry.setSelfieUrl(dto.getSelfieUrl());
        entry.setNotes(dto.getNotes());
        entry.setCreatedAt(LocalDateTime.now());

        System.out.println("Entity conversion completed");
        return entry;
    }

}