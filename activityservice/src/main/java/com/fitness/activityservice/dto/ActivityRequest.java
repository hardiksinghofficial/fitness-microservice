package com.fitness.activityservice.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fitness.activityservice.model.ActivityType;
import lombok.Data;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.LocalDateTime;
import java.util.Map;

@Data
public class ActivityRequest {
    private String id;
    private String userId;
    private ActivityType type;
    private Integer duration;
    private Integer caloriesBurned;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd['T'][ ]HH:mm[:ss]")
    private LocalDateTime startTime;

    @Field("metrics")
    private Map<String, Object> additionalMetrics;
}
