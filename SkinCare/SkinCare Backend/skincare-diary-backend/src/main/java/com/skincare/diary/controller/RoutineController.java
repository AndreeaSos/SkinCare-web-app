package com.skincare.diary.controller;

import com.skincare.diary.dto.RoutineDTO;
import com.skincare.diary.service.RoutineService;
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
@RequestMapping("/api/routines")
public class RoutineController {

    @Autowired
    private RoutineService routineService;

    @GetMapping
    public ResponseEntity<List<RoutineDTO>> getAllRoutines() {
        return ResponseEntity.ok(routineService.getAllRoutines());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoutineDTO> getRoutineById(@PathVariable Long id) {
        return ResponseEntity.ok(routineService.getRoutineById(id));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<RoutineDTO>> getRoutinesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(routineService.getRoutinesByUser(userId));
    }

    @GetMapping("/user/{userId}/timeOfDay/{timeOfDay}")
    public ResponseEntity<List<RoutineDTO>> getRoutinesByUserAndTimeOfDay(
            @PathVariable Long userId, @PathVariable String timeOfDay) {
        return ResponseEntity.ok(routineService.getRoutinesByUserAndTimeOfDay(userId, timeOfDay));
    }

    @PostMapping
    public ResponseEntity<RoutineDTO> createRoutine(@RequestBody RoutineDTO routineDTO) {
        return new ResponseEntity<>(routineService.createRoutine(routineDTO), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<RoutineDTO> updateRoutine(@PathVariable Long id, @RequestBody RoutineDTO routineDTO) {
        return ResponseEntity.ok(routineService.updateRoutine(id, routineDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoutine(@PathVariable Long id) {
        routineService.deleteRoutine(id);
        return ResponseEntity.noContent().build();
    }

}