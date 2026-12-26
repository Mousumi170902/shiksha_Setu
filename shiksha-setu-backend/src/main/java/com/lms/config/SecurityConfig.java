package com.lms.config;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.lms.filter.JwtAuthFilter;
import com.lms.utility.Constants.UserRole;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

	@Autowired
	private JwtAuthFilter authFilter;

	@Bean
	// authentication
	public UserDetailsService userDetailsService() {
		return new CustomUserDetailsService();
	}

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

		http.csrf(csrf -> csrf.disable()).cors(cors -> cors.disable())

				.authorizeHttpRequests(auth -> auth
						.requestMatchers("/error", "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
						.requestMatchers(HttpMethod.POST, "/api/user/login", "/api/user/register").permitAll()
						// the catalogue; video and notes names are removed for people not enrolled
						.requestMatchers(HttpMethod.GET, "/api/course/category/fetch/all", "/api/course/fetch/status-wise",
								"/api/course/fetch/course-id", "/api/course/fetch/category-wise", "/api/course/fetch/name-wise")
						.permitAll()
						// uploaded files have random names; <img>, <video> and download links cannot send a token
						.requestMatchers(HttpMethod.GET, "/api/course/*", "/api/user/*", "/api/course/video/*",
								"/api/course/notes/*/download")
						.permitAll()
						.requestMatchers("/api/user/admin/register", "/api/course/category/**", "/api/user/fetch/role-wise", "/api/user/mentor/delete",
								"/api/course/booking/fetch/all")
						.hasAuthority(UserRole.ROLE_ADMIN.value())
						.requestMatchers("/api/user/mentor/detail/update", "/api/course/add", "/api/course/section/add",
								"/api/course/section/topic/add")
						.hasAuthority(UserRole.ROLE_MENTOR.value())
						.requestMatchers("/api/course/booking/add").hasAuthority(UserRole.ROLE_STUDENT.value())
						.anyRequest().authenticated())
				.exceptionHandling(errors -> errors
						.authenticationEntryPoint((request, response, ex) -> reject(response, 401, "Please log in"))
						.accessDeniedHandler((request, response, ex) -> reject(response, 403, "You are not allowed to do this")))

				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

		http.addFilterBefore(authFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();

	}

	private static void reject(HttpServletResponse response, int status, String message) throws IOException {
		response.setStatus(status);
		response.setContentType("application/json");
		response.getWriter().write("{\"responseMessage\":\"" + message + "\",\"success\":false}");
	}

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public AuthenticationProvider authenticationProvider() {
		DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider();
		authenticationProvider.setUserDetailsService(userDetailsService());
		authenticationProvider.setPasswordEncoder(passwordEncoder());
		return authenticationProvider;
	}

	@Bean
	public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
		return config.getAuthenticationManager();
	}

}
