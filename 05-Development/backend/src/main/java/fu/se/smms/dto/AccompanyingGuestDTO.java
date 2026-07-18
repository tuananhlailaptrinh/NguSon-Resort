package fu.se.smms.dto;

/**
 * DTO for carrying accompanying guest information during check-in.
 */
public class AccompanyingGuestDTO {

    private String fullName;
    private String identityDocument;
    private String relationship;
    private Boolean isChild;
    private String documentType; // CCCD or PASSPORT
    private String frontImageUrl;
    private String backImageUrl;

    public AccompanyingGuestDTO() {}

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }

    public String getFrontImageUrl() { return frontImageUrl; }
    public void setFrontImageUrl(String frontImageUrl) { this.frontImageUrl = frontImageUrl; }

    public String getBackImageUrl() { return backImageUrl; }
    public void setBackImageUrl(String backImageUrl) { this.backImageUrl = backImageUrl; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getIdentityDocument() { return identityDocument; }
    public void setIdentityDocument(String identityDocument) { this.identityDocument = identityDocument; }

    public String getRelationship() { return relationship; }
    public void setRelationship(String relationship) { this.relationship = relationship; }

    public Boolean getIsChild() { return isChild; }
    public void setIsChild(Boolean isChild) { this.isChild = isChild; }
}
