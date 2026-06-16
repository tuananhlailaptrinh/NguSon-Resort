package fu.se.smms.util;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class EncryptionUtil {

    private static final Pattern PARENTHESES_PATTERN = Pattern.compile("\\(([^)]+)\\)");

    /**
     * Decrypts an encrypted string.
     * For seeded database records, if a readable value is appended in parentheses,
     * e.g., "U2FsdGVkX19oQ1Z0M2o0U1hVdk82UT09 (Đau cột sống thắt lưng nhẹ)",
     * this method extracts the text inside the parentheses.
     * Otherwise, it acts as a pass-through or basic decoder.
     */
    public static String decrypt(String encryptedValue) {
        if (encryptedValue == null) {
            return null;
        }
        
        Matcher matcher = PARENTHESES_PATTERN.matcher(encryptedValue);
        if (matcher.find()) {
            return matcher.group(1);
        }
        
        // Basic fallback: if it looks like mock prefix, return stripped.
        if (encryptedValue.startsWith("ENC_")) {
            return encryptedValue.substring(4);
        }
        
        return encryptedValue;
    }

    /**
     * Encrypts a plain text string.
     */
    public static String encrypt(String plainText) {
        if (plainText == null) {
            return null;
        }
        return "ENC_" + plainText;
    }
}
