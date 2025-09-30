package com.skincare.diary.controller;

import com.skincare.diary.dto.JournalDTO;
import com.skincare.diary.service.JournalService;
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
@RequestMapping("/api/journal")
public class JournalController {

    @Autowired
    private JournalService journalService;

    @GetMapping
    public ResponseEntity<List<JournalDTO>> getAllJournalEntries() {
        return ResponseEntity.ok(journalService.getAllJournalEntries());
    }

    @GetMapping("/{id}")
    public ResponseEntity<JournalDTO> getJournalEntryById(@PathVariable Long id) {
        return ResponseEntity.ok(journalService.getJournalEntryById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<JournalDTO>> getJournalEntriesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(journalService.getJournalEntriesByUser(userId));
    }

    @PostMapping
    public ResponseEntity<JournalDTO> createJournalEntry(@RequestBody JournalDTO journalDTO) {
        return new ResponseEntity<>(journalService.createJournalEntry(journalDTO), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<JournalDTO> updateJournalEntry(@PathVariable Long id, @RequestBody JournalDTO journalDTO) {
        return ResponseEntity.ok(journalService.updateJournalEntry(id, journalDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJournalEntry(@PathVariable Long id) {
        journalService.deleteJournalEntry(id);
        return ResponseEntity.noContent().build();
    }

}