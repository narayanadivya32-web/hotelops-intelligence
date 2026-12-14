package com.travelcom.travelcom.repository;

import com.travelcom.travelcom.entity.UploadedFile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UploadedFileRepository extends JpaRepository<UploadedFile,Long> {
}
