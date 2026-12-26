package com.lms;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** Who may call what: visitors, students, mentors and admins against the real filter chain. */
@SpringBootTest
@AutoConfigureMockMvc
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class AccessControlTests {

	@Autowired
	private MockMvc mvc;

	private final ObjectMapper json = new ObjectMapper();

	private record Account(int id, String token) {
	}

	private record Reply(int status, JsonNode body, String text) {
	}

	private Account admin, mentor, otherMentor, student, otherStudent;
	private int courseId, sectionId;

	@BeforeAll
	void seed() throws Exception {
		admin = login("admin");
		mentor = join("mentor", "Mentor");
		otherMentor = join("mentor2", "Mentor");
		student = join("student", "Student");
		otherStudent = join("student2", "Student");

		send(body(post("/api/course/category/add"), "{\"name\":\"Java\",\"description\":\"Java\"}"), admin);
		int categoryId = send(get("/api/course/category/fetch/all"), null).body().at("/categories/0/id").asInt();

		courseId = send(multipart("/api/course/add").file(file("notesFileName", "notes.pdf"))
				.file(file("thumbnail", "cover.png")).param("mentorId", "" + mentor.id())
				.param("categoryId", "" + categoryId).param("name", "Spring").param("description", "REST")
				.param("type", "Paid").param("fee", "500").param("discountInPercent", "0")
				.param("prerequisite", "Java"), mentor).body().at("/course/id").asInt();
		sectionId = send(body(post("/api/course/section/add"), section()), mentor).body().at("/course/sections/0/id").asInt();
		assertThat(send(topic(), mentor).status()).isEqualTo(200);
		assertThat(send(body(post("/api/course/booking/add"), booking(student)), student).status()).isEqualTo(200);
	}

	@Test
	void visitorsSeeTheCatalogueButNoLockedContent() throws Exception {
		for (String videoShow : new String[] { "No", "Yes" }) {
			Reply reply = send(get("/api/course/fetch/course-id?courseId=" + courseId + "&videoShow=" + videoShow), null);
			assertThat(reply.status()).isEqualTo(200);
			assertThat(video(reply)).isEmpty();
			assertThat(reply.body().at("/course/notesFileName").asText()).isEmpty();
			assertThat(reply.text()).doesNotContain("9000000000", "mentor@test.dev");
		}
	}

	@Test
	void onlyEntitledPeopleGetVideosAndNotes() throws Exception {
		String url = "/api/course/fetch/course-id?courseId=" + courseId + "&videoShow=Yes";
		for (Account allowed : new Account[] { student, mentor, admin }) {
			Reply reply = send(get(url), allowed);
			assertThat(video(reply)).isNotEmpty();
			assertThat(reply.body().at("/course/notesFileName").asText()).isNotEmpty();
		}
		for (Account refused : new Account[] { otherStudent, otherMentor }) {
			assertThat(video(send(get(url), refused))).isEmpty();
		}
	}

	@Test
	void visitorsAndBadTokensGetNothingPrivate() throws Exception {
		Account forged = new Account(0, "not.a.token");
		for (String url : new String[] { "/api/course/booking/fetch/all", "/api/user/fetch/role-wise?role=Student",
				"/api/user/fetch/user-id?userId=" + student.id(), "/api/course/mentor/dashboard?mentorId=" + mentor.id() }) {
			assertThat(send(get(url), null).status()).as(url).isEqualTo(401);
			assertThat(send(get(url), forged).status()).as(url).isEqualTo(401);
		}
		assertThat(send(get("/api/course/category/fetch/all"), forged).status()).isEqualTo(200);
	}

	@Test
	void nobodyCanMakeThemselvesAdmin() throws Exception {
		assertThat(send(body(post("/api/user/register"), account("sneaky", "Admin")), null).status()).isEqualTo(400);
		assertThat(send(body(post("/api/user/admin/register"), account("sneaky", "Admin")), null).status()).isEqualTo(401);
		assertThat(send(body(post("/api/user/admin/register"), account("sneaky", "Admin")), student).status()).isEqualTo(403);
		assertThat(send(body(post("/api/user/admin/register"), account("admin2", "Admin")), admin).status()).isEqualTo(200);
	}

	@Test
	void thereIsNoBuiltInAdminPassword() throws Exception {
		Reply reply = send(body(post("/api/user/login"), "{\"emailId\":\"yash@gmail.com\",\"password\":\"123456\"}"), null);
		assertThat(reply.status()).isEqualTo(400);
	}

	@Test
	void studentsAreLimitedToTheirOwnData() throws Exception {
		assertThat(send(get("/api/course/booking/fetch/all"), student).status()).isEqualTo(403);
		assertThat(send(get("/api/user/fetch/role-wise?role=Student"), student).status()).isEqualTo(403);
		assertThat(send(body(post("/api/course/category/add"), "{\"name\":\"X\"}"), student).status()).isEqualTo(403);
		assertThat(send(get("/api/course/booking/fetch/customer-wise?customerId=" + student.id()), otherStudent).status())
				.isEqualTo(403);
		assertThat(send(body(post("/api/course/booking/add"), booking(student)), otherStudent).status()).isEqualTo(403);
		assertThat(send(get("/api/user/fetch/user-id?userId=" + student.id()), student).status()).isEqualTo(200);
	}

	@Test
	void mentorsCanOnlyChangeTheirOwnCourses() throws Exception {
		assertThat(send(body(post("/api/course/section/add"), section()), otherMentor).status()).isEqualTo(403);
		assertThat(send(topic(), otherMentor).status()).isEqualTo(403);
		assertThat(send(delete("/api/course/delete?courseId=" + courseId), otherMentor).status()).isEqualTo(403);
		assertThat(send(delete("/api/course/delete?courseId=" + courseId), student).status()).isEqualTo(403);
		assertThat(send(get("/api/course/mentor/dashboard?mentorId=" + mentor.id()), otherMentor).status()).isEqualTo(403);
		assertThat(send(get("/api/course/booking/fetch/course-wise?courseId=" + courseId), otherMentor).status())
				.isEqualTo(403);
		assertThat(send(get("/api/course/mentor/dashboard?mentorId=" + mentor.id()), mentor).status()).isEqualTo(200);
	}

	@Test
	void cardDetailsAreNeverReturned() throws Exception {
		for (Reply reply : new Reply[] {
				send(get("/api/course/booking/fetch/all"), admin),
				send(get("/api/course/booking/fetch/customer-wise?customerId=" + student.id()), student),
				send(get("/api/course/mentor/dashboard?mentorId=" + mentor.id()), mentor) }) {
			assertThat(reply.status()).isEqualTo(200);
			assertThat(reply.text()).contains("bookingId").doesNotContain("cardNo", "cvv", "4111111111111111");
		}
	}

	private static String video(Reply reply) {
		return reply.body().at("/course/sections/0/courseSectionTopics/0/videoFileName").asText();
	}

	private Reply send(MockHttpServletRequestBuilder request, Account as) throws Exception {
		if (as != null) {
			request.header("Authorization", "Bearer " + as.token());
		}
		var response = mvc.perform(request).andReturn().getResponse();
		String text = response.getContentAsString();
		return new Reply(response.getStatus(), json.readTree(text.isEmpty() ? "{}" : text), text);
	}

	private static MockHttpServletRequestBuilder body(MockHttpServletRequestBuilder request, String content) {
		return request.contentType(MediaType.APPLICATION_JSON).content(content);
	}

	private static String account(String name, String role) {
		return """
				{"firstName":"%s","lastName":"Test","emailId":"%s@test.dev","password":"secret123","role":"%s",
				 "phoneNo":"9000000000","street":"Main Road","city":"Pune","pincode":411001}""".formatted(name, name, role);
	}

	private Account join(String name, String role) throws Exception {
		assertThat(send(body(post("/api/user/register"), account(name, role)), null).status()).isEqualTo(200);
		return login(name);
	}

	private Account login(String name) throws Exception {
		JsonNode reply = send(body(post("/api/user/login"),
				"{\"emailId\":\"" + name + "@test.dev\",\"password\":\"secret123\"}"), null).body();
		return new Account(reply.at("/user/id").asInt(), reply.at("/jwtToken").asText());
	}

	private static MockMultipartFile file(String field, String name) {
		return new MockMultipartFile(field, name, "application/octet-stream", "sample".getBytes());
	}

	private String section() {
		return "{\"courseId\":" + courseId + ",\"srNo\":\"1\",\"name\":\"Start\",\"description\":\"Start\"}";
	}

	private MockHttpServletRequestBuilder topic() {
		return multipart("/api/course/section/topic/add").file(file("video", "lesson.mp4"))
				.param("sectionId", "" + sectionId).param("srNo", "1").param("name", "Intro")
				.param("description", "Intro");
	}

	private String booking(Account customer) {
		return "{\"courseId\":" + courseId + ",\"customerId\":" + customer.id()
				+ ",\"cardNo\":\"4111111111111111\",\"nameOnCard\":\"Test\",\"cvv\":\"000\",\"expiryDate\":\"12/30\",\"amount\":500}";
	}
}
