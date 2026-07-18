package fu.se.smms.service;

import org.springframework.web.multipart.MultipartFile;

/**
 * Service interface for securely storing uploaded files.
 */
public interface FileStorageService {
    /**
     * Store an uploaded image file securely and return its web-accessible relative URL path.
     *
     * @param file The uploaded MultipartFile
     * @return Relative URL path
     */
    String storeFile(MultipartFile file);
}
