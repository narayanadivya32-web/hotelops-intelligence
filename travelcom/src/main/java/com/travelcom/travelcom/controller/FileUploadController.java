package com.travelcom.travelcom.controller;

import com.travelcom.travelcom.entity.RateRecord;
import com.travelcom.travelcom.entity.UploadedFile;
import com.travelcom.travelcom.exception.ResourceNotFoundException;
import com.travelcom.travelcom.repository.RateRecordRepository;
import com.travelcom.travelcom.repository.UploadedFileRepository;
import com.travelcom.travelcom.service.FileProcessingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    @Autowired
    private FileProcessingService fileProcessingService;

    @Autowired
    private UploadedFileRepository uploadedFileRepository;

    @Autowired
    private RateRecordRepository rateRecordRepository;

    // 1. Upload API (Already working)
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("Please select a file to upload.");
        }
        try {
            UploadedFile result = fileProcessingService.processCsvFile(file);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to upload file: " + e.getMessage());
        }
    }

    // 2. Get all uploaded files (History)
    // 2. Get all uploaded files (paged, newest first)
    @GetMapping
    public ResponseEntity<Page<UploadedFile>> getAllFiles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(uploadedFileRepository.findAllByOrderByUploadedAtDesc(pageable));
    }

    // 3. Get details of a specific file
    @GetMapping("/{id}/status")
    public ResponseEntity<?> getFileStatus(@PathVariable("id") Long id) {
        return uploadedFileRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseThrow(()-> new ResourceNotFoundException("File with id" + id + "not found"));
    }

    // 4. Get all hotel rates for a specific file
    @GetMapping("/{id}/records")
    public ResponseEntity<List<RateRecord>> getFileRecords(@PathVariable("id") Long id) {
        if (!uploadedFileRepository.existsById(id)) {
            throw new ResourceNotFoundException("File with id" + id + "not found");
        }
        List<RateRecord> records = rateRecordRepository.findByUploadedFileId(id);
        return ResponseEntity.ok(records);
    }

}