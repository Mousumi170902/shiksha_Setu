package com.lms.config;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.lms.entity.Course;
import com.lms.entity.CourseSection;
import com.lms.entity.User;
import com.lms.service.BookingService;
import com.lms.service.CourseSectionService;
import com.lms.service.CourseService;
import com.lms.service.UserService;
import com.lms.utility.Constants.ActiveStatus;
import com.lms.utility.Constants.UserRole;

/**
 * Decides whose data a signed-in user may touch. Roles are checked in
 * SecurityConfig; the ownership rules used by @PreAuthorize are here.
 */
@Component("access")
public class AccessGuard {

	@Autowired
	private UserService userService;

	@Autowired
	private CourseService courseService;

	@Autowired
	private CourseSectionService courseSectionService;

	@Autowired
	private BookingService bookingService;

	/** The signed-in user, or null for a visitor. */
	public User currentUser() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication == null) {
			return null;
		}
		return userService.getUserByEmailAndStatus(authentication.getName(), ActiveStatus.ACTIVE.value());
	}

	public boolean isAdmin() {
		return isAdmin(currentUser());
	}

	public boolean isSelf(int userId) {
		User user = currentUser();
		return user != null && user.getId() == userId;
	}

	public boolean isSelfOrAdmin(int userId) {
		User user = currentUser();
		return user != null && (user.getId() == userId || isAdmin(user));
	}

	public boolean ownsCourse(int courseId) {
		return owns(currentUser(), courseService.getById(courseId));
	}

	public boolean ownsSection(int sectionId) {
		CourseSection section = courseSectionService.getById(sectionId);
		return section != null && owns(currentUser(), section.getCourse());
	}

	/**
	 * Blanks video and notes file names the caller is not entitled to. Only admins,
	 * the course's mentor and enrolled students get them. The entities are changed
	 * for the response only, so call this from read requests.
	 */
	public void hideLockedContent(List<Course> courses, boolean withVideos) {
		User user = currentUser();
		// read the enrolments before changing any entity
		Set<Integer> enrolled = user != null && UserRole.ROLE_STUDENT.value().equals(user.getRole())
				? bookingService.getBookingByCustomer(user).stream().map(booking -> booking.getCourse().getId())
						.collect(Collectors.toSet())
				: Set.of();

		for (Course course : courses) {
			boolean entitled = isAdmin(user) || owns(user, course) || enrolled.contains(course.getId());
			if (!entitled) {
				course.setNotesFileName("");
			}
			if (!(entitled && withVideos) && course.getSections() != null) {
				course.getSections().forEach(section -> section.getCourseSectionTopics()
						.forEach(topic -> topic.setVideoFileName("")));
			}
		}
	}

	private static boolean isAdmin(User user) {
		return user != null && UserRole.ROLE_ADMIN.value().equals(user.getRole());
	}

	private static boolean owns(User user, Course course) {
		return user != null && course != null && course.getMentor() != null
				&& course.getMentor().getId() == user.getId();
	}
}
