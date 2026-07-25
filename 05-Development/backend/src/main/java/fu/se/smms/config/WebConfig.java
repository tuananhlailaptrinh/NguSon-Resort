package fu.se.smms.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    // NOTE: CORS is fully configured in SecurityConfig.corsConfigurationSource()
    // to support ports 5173–5179. Do NOT add addCorsMappings() here as it would
    // override the Security CORS config and restrict access to only localhost:5173.

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        java.io.File dir = new java.io.File(System.getProperty("user.dir"));
        java.io.File root = dir;
        while (dir != null) {
            if (new java.io.File(dir, "data_dong_bo").exists() || new java.io.File(dir, "05-Development").exists()) {
                root = dir;
                break;
            }
            dir = dir.getParentFile();
        }
        java.io.File dishesDir = new java.io.File(root, "05-Development/frontend/public/images/dishes");
        String path = "file:///" + dishesDir.getAbsolutePath().replace("\\", "/") + "/";
        registry.addResourceHandler("/images/dishes/**")
                .addResourceLocations(path);

        java.io.File backendUploadsDir = new java.io.File(root, "05-Development/backend/uploads");
        java.io.File rootUploadsDir = new java.io.File(root, "uploads");
        java.io.File currUploadsDir = new java.io.File(System.getProperty("user.dir"), "uploads");

        if (!backendUploadsDir.exists()) backendUploadsDir.mkdirs();
        if (!rootUploadsDir.exists()) rootUploadsDir.mkdirs();
        if (!currUploadsDir.exists()) currUploadsDir.mkdirs();

        String path1 = "file:///" + backendUploadsDir.getAbsolutePath().replace("\\", "/") + "/";
        String path2 = "file:///" + rootUploadsDir.getAbsolutePath().replace("\\", "/") + "/";
        String path3 = "file:///" + currUploadsDir.getAbsolutePath().replace("\\", "/") + "/";

        registry.addResourceHandler("/uploads/**", "/api/uploads/**")
                .addResourceLocations(path1, path2, path3);
    }
}
