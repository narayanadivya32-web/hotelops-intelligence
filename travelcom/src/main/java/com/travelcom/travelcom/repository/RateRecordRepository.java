package com.travelcom.travelcom.repository;

import com.travelcom.travelcom.entity.RateRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
public interface RateRecordRepository extends JpaRepository<RateRecord,Long> {
    // Add this line to fetch records by the uploaded file's ID
    List<RateRecord> findByUploadedFileId(Long uploadedField);
}
