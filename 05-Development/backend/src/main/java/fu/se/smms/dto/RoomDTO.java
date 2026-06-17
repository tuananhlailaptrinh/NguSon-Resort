package fu.se.smms.dto;

public class RoomDTO {
    private Integer roomId;
    private String roomNumber;
    private String status;
    private String roomTypeName;

    public RoomDTO() {}

    public RoomDTO(Integer roomId, String roomNumber, String status, String roomTypeName) {
        this.roomId = roomId;
        this.roomNumber = roomNumber;
        this.status = status;
        this.roomTypeName = roomTypeName;
    }

    public static RoomDTOBuilder builder() {
        return new RoomDTOBuilder();
    }

    public Integer getRoomId() { return roomId; }
    public void setRoomId(Integer roomId) { this.roomId = roomId; }
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getRoomTypeName() { return roomTypeName; }
    public void setRoomTypeName(String roomTypeName) { this.roomTypeName = roomTypeName; }

    public static class RoomDTOBuilder {
        private Integer roomId;
        private String roomNumber;
        private String status;
        private String roomTypeName;

        public RoomDTOBuilder roomId(Integer roomId) { this.roomId = roomId; return this; }
        public RoomDTOBuilder roomNumber(String roomNumber) { this.roomNumber = roomNumber; return this; }
        public RoomDTOBuilder status(String status) { this.status = status; return this; }
        public RoomDTOBuilder roomTypeName(String roomTypeName) { this.roomTypeName = roomTypeName; return this; }
        public RoomDTO build() {
            return new RoomDTO(roomId, roomNumber, status, roomTypeName);
        }
    }
}
