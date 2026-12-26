package com.lms;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.lms.entity.User;
import com.lms.service.UserService;
import com.lms.utility.Constants.ActiveStatus;
import com.lms.utility.Constants.UserRole;

@SpringBootApplication
public class LmsBackendApplication implements CommandLineRunner {

	private final Logger LOG = LoggerFactory.getLogger(LmsBackendApplication.class);

	@Autowired
	private UserService userService;

	@Autowired
	private PasswordEncoder passwordEncoder;

	public static void main(String[] args) {
		SpringApplication.run(LmsBackendApplication.class, args);
	}

	@Value("${ADMIN_EMAIL:}")
	private String adminEmail;

	@Value("${ADMIN_PASSWORD:}")
	private String adminPassword;

	/** Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD; no password is built in. */
	@Override
	public void run(String... args) throws Exception {

		if (adminEmail.isBlank() || adminPassword.isBlank()) {
			if (this.userService.getUserByRoleAndStatus(UserRole.ROLE_ADMIN.value(), ActiveStatus.ACTIVE.value())
					.isEmpty()) {
				LOG.warn("No admin account yet: set ADMIN_EMAIL and ADMIN_PASSWORD and restart to create one");
			}
			return;
		}

		if (this.userService.getUserByEmailid(adminEmail) == null) {
			User user = new User();
			user.setFirstName("Admin");
			user.setEmailId(adminEmail);
			user.setPassword(passwordEncoder.encode(adminPassword));
			user.setRole(UserRole.ROLE_ADMIN.value());
			user.setStatus(ActiveStatus.ACTIVE.value());
			this.userService.addUser(user);
			LOG.info("Admin account created from ADMIN_EMAIL");
		}
	}

}