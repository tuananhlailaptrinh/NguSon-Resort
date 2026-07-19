package fu.se.smms.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "shift_preferences")
public class ShiftPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "employee_name", nullable = false, length = 100)
    private String employeeName;

    @Column(name = "preferred_shifts", length = 255)
    private String preferredShifts;

    @Column(name = "unavailable_dates", length = 255)
    private String unavailableDates;

    public ShiftPreference() {}

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public void setEmployeeName(String employeeName) {
        this.employeeName = employeeName;
    }

    public String getPreferredShifts() {
        return preferredShifts;
    }

    public void setPreferredShifts(String preferredShifts) {
        this.preferredShifts = preferredShifts;
    }

    public String getUnavailableDates() {
        return unavailableDates;
    }

    public void setUnavailableDates(String unavailableDates) {
        this.unavailableDates = unavailableDates;
    }
}
