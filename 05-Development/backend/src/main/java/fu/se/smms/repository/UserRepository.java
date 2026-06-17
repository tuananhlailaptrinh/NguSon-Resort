package fu.se.smms.repository;

import fu.se.smms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Integer> {
    List<User> findByRole(String role);
    java.util.Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRoleNot(String role);
    List<User> findByPhone(String phone);
}
