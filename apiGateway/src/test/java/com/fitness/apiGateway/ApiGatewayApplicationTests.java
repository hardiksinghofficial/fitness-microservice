package com.fitness.apiGateway;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
	"spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost:8087/realms/fitness-oauth2/protocol/openid-connect/certs"
})
class ApiGatewayApplicationTests {

	@Test
	void contextLoads() {
	}

}
