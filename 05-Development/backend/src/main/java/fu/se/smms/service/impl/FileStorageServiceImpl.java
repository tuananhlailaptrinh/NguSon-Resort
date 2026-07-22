package fu.se.smms.service.impl;

import fu.se.smms.exception.BusinessException;
import fu.se.smms.service.FileStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageServiceImpl implements FileStorageService {

    private static final List<String> ALLOWED_MIME_TYPES = List.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
    );

    private static final String UPLOAD_BASE_DIR = "uploads/documents";

    @Override
    public String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        // Validate MIME type
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_MIME_TYPES.contains(contentType.toLowerCase())) {
            throw new BusinessException("FILE-001", HttpStatus.BAD_REQUEST,
                    "Định dạng tệp tin không hợp lệ. Chỉ chấp nhận các định dạng ảnh: JPEG, JPG, PNG, WEBP.");
        }

        // Determine file extension
        String originalFilename = file.getOriginalFilename();
        String extension = ".png";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
            if (!extension.matches("^\\.(jpg|jpeg|png|webp)$")) {
                extension = ".png";
            }
        }

        // Build path: uploads/documents/YYYYMM/
        String yearMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));
        Path uploadDirPath = Paths.get(UPLOAD_BASE_DIR, yearMonth);

        try {
            if (!Files.exists(uploadDirPath)) {
                Files.createDirectories(uploadDirPath);
            }

            // Generate UUID filename
            String newFilename = UUID.randomUUID().toString() + extension;
            Path targetPath = uploadDirPath.resolve(newFilename);

            // Copy file content
            Files.copy(file.getInputStream(), targetPath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            // Return static web URL (relative)
            return "/uploads/documents/" + yearMonth + "/" + newFilename;
        } catch (IOException e) {
            throw new BusinessException("FILE-002", HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể lưu tệp tin ảnh vào hệ thống storage: " + e.getMessage());
        }
    }
}
