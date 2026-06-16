package fu.se.smms.repository;

import fu.se.smms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    List<User> findByRole(String role);
    java.util.Optional<User> findByEmail(String email);
}