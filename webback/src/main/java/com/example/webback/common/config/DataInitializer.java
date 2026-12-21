package com.example.webback.common.config;

import com.example.webback.user.User;
import com.example.webback.user.UserRepository;
import com.example.webback.user.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        seedUserIfMissing("admin", "admin@example.com", "Admin@123", "Quản trị viên", UserRole.ADMIN);

        seedUserIfMissing("buyer1", "buyer1@gmail.com", "Buyer@123", "Nguyễn Văn An", UserRole.BUYER);
        seedUserIfMissing("buyer2", "buyer2@gmail.com", "Buyer@123", "Trần Thị Bình", UserRole.BUYER);
        seedUserIfMissing("buyer3", "buyer3@gmail.com", "Buyer@123", "Lê Minh Cường", UserRole.BUYER);
        seedUserIfMissing("buyer4", "buyer4@gmail.com", "Buyer@123", "Phạm Thị Lan", UserRole.BUYER);
        seedUserIfMissing("buyer5", "buyer5@gmail.com", "Buyer@123", "Hoàng Quốc Việt", UserRole.BUYER);

        seedUserIfMissing("seller1", "seller1@gmail.com", "Seller@123", "Nguyễn Thành Long", UserRole.SELLER);
        seedUserIfMissing("seller2", "seller2@gmail.com", "Seller@123", "Trần Quang Huy", UserRole.SELLER);
        seedUserIfMissing("seller3", "seller3@gmail.com", "Seller@123", "Võ Thu Hà", UserRole.SELLER);
        seedUserIfMissing("seller4", "seller4@gmail.com", "Seller@123", "Đặng Minh Tuấn", UserRole.SELLER);
        seedUserIfMissing("seller5", "seller5@gmail.com", "Seller@123", "Bùi Lan Phương", UserRole.SELLER);
    }

    private void seedUserIfMissing(String username, String email, String rawPassword, String fullName, UserRole role) {
        if (userRepository.existsByUsername(username) || userRepository.existsByEmail(email)) {
            return;
        }
        User user = User.builder()
                .username(username)
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .fullName(fullName)
                .role(role)
                .isActive(true)
                .build();
        userRepository.save(user);
    }
}
