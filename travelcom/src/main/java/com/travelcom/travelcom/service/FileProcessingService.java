package com.travelcom.travelcom.service;

import com.travelcom.travelcom.entity.FileStatus;
import com.travelcom.travelcom.entity.RateRecord;
import com.travelcom.travelcom.entity.UploadedFile;
import com.travelcom.travelcom.repository.RateRecordRepository;
import com.travelcom.travelcom.repository.UploadedFileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class FileProcessingService {

    @Autowired
    private UploadedFileRepository fileRepository;

    @Autowired
    private RateRecordRepository rateRecordRepository;

    public UploadedFile processCsvFile(MultipartFile file) {
        UploadedFile uploadedFile = new UploadedFile();
        uploadedFile.setFileName(file.getOriginalFilename());
        uploadedFile.setUploadedAt(LocalDateTime.now());
        uploadedFile.setStatus(FileStatus.PROCESSING);

        // Save initial file record
        uploadedFile = fileRepository.save(uploadedFile);

        List<RateRecord> recordsToSave = new ArrayList<>();
        int failedRecords = 0;

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;
            boolean isHeader = true;
            int totalRows = 0;

            // Assuming format: Property ID, Hotel name, Stay date, Lowest rate, Currency
            // Example: HT001,Grand Palace,10 Dec 2026,120,GBP
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM yyyy");

            while ((line = reader.readLine()) != null) {
                if (isHeader) {
                    isHeader = false;
                    continue; // Skip header row
                }

                totalRows++;
                String[] columns = line.split(",");

                if (columns.length < 5) {
                    failedRecords++;
                    continue;
                }

                try {
                    RateRecord record = new RateRecord();
                    record.setUploadedFile(uploadedFile);
                    record.setPropertyId(columns[0].trim());
                    record.setHotelName(columns[1].trim());
                    record.setStayDate(LocalDate.parse(columns[2].trim(), formatter));
                    record.setLowestRate(new BigDecimal(columns[3].trim()));
                    record.setCurrency(columns[4].trim());

                    recordsToSave.add(record);
                } catch (Exception e) {
                    // Row parsing failed (e.g., bad date or number format)
                    failedRecords++;
                }
            }

            // Bulk save valid records
            rateRecordRepository.saveAll(recordsToSave);

            uploadedFile.setTotalRecords(totalRows);
            uploadedFile.setProcessedRecords(recordsToSave.size());
            uploadedFile.setFailedRecords(failedRecords);
            uploadedFile.setStatus(FileStatus.COMPLETED);

        } catch (Exception e) {
            uploadedFile.setStatus(FileStatus.FAILED);
        }

        return fileRepository.save(uploadedFile);
    }
}