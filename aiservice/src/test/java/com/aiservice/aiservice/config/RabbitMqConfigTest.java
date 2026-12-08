package com.aiservice.aiservice.config;

import com.aiservice.aiservice.model.Activity;
import org.junit.jupiter.api.Test;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.core.MessageProperties;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.core.ParameterizedTypeReference;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;

class RabbitMqConfigTest {

    @Test
    void jsonMessageConverter_deserializesActivityWithForeignTypeIdAndLocalDateTime() {
        rabbitMqConfig config = new rabbitMqConfig();
        Jackson2JsonMessageConverter converter = (Jackson2JsonMessageConverter) config.jsonMessageConverter();

        String json = """
                {
                  "id": "act-100",
                  "userId": "user-9",
                  "type": "CYCLING",
                  "duration": 45,
                  "caloriesBurned": 400,
                  "startTime": "2026-11-28T10:15:30"
                }
                """;
        MessageProperties props = new MessageProperties();
        props.setContentType(MessageProperties.CONTENT_TYPE_JSON);
        props.setHeader("__TypeId__", "com.fitness.activityservice.model.Activity");
        props.setInferredArgumentType(new ParameterizedTypeReference<Activity>() {}.getType());

        Message message = new Message(json.getBytes(StandardCharsets.UTF_8), props);
        Object converted = converter.fromMessage(message);

        assertThat(converted).isInstanceOf(Activity.class);
        Activity activity = (Activity) converted;
        assertThat(activity.getId()).isEqualTo("act-100");
        assertThat(activity.getStartTime()).isNotNull();
        assertThat(activity.getStartTime().getHour()).isEqualTo(10);
    }
}
