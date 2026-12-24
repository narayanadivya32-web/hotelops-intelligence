package com.travelcom.travelcom.repository;

import com.travelcom.travelcom.entity.UploadedFile;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;



public interface UploadedFileRepository extends JpaRepository<UploadedFile,Long> {

    Page<UploadedFile> findAllByOrderByUploadedAtDesc(Pageable pageable);
}
