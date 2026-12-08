package com.aiservice.aiservice.service;

import com.aiservice.aiservice.model.Activity;
import com.aiservice.aiservice.model.Recommendation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityAIServiceTest {

    @Mock
    private GeminiService geminiService;

    @InjectMocks
    private ActivityAIService activityAIService;

    private Activity activity;

    @BeforeEach
    void setUp() {
        activity = new Activity();
        activity.setId("act-1");
        activity.setUserId("user-1");
        activity.setType("RUNNING");
        activity.setDuration(30);
        activity.setCaloriesBurned(300);
        activity.setAdditionalMetrics(Map.of("distanceKm", 5));
    }

    @Test
    void generateRecommendation_parsesMarkdownWrappedGeminiResponse() {
        String geminiPayload = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "```json\\r\\n{\\r\\n  \\"analysis\\": {\\r\\n    \\"overall\\": \\"Great run\\",\\r\\n    \\"pace\\": \\"Steady pace\\",\\r\\n    \\"heartRate\\": \\"Optimal zone\\",\\r\\n    \\"caloriesBurned\\": \\"Good burn\\"\\r\\n  },\\r\\n  \\"improvements\\": [{\\"area\\": \\"Stamina\\", \\"recommendation\\": \\"Add intervals\\"}],\\r\\n  \\"suggestions\\": [{\\"workout\\": \\"Tempo Run\\", \\"description\\": \\"20 min steady\\"}],\\r\\n  \\"safety\\": [\\"Hydrate well\\"]\\r\\n}\\r\\n```"
                          }
                        ]
                      }
                    }
                  ]
                }
                """;
        when(geminiService.getAnswer(anyString())).thenReturn(geminiPayload);

        Recommendation result = activityAIService.generateRecommendation(activity);

        assertThat(result.getActivityId()).isEqualTo("act-1");
        assertThat(result.getUserId()).isEqualTo("user-1");
        assertThat(result.getActivityType()).isEqualTo("RUNNING");
        assertThat(result.getRecommendation()).contains("Overall:Great run");
        assertThat(result.getRecommendation()).contains("Pace:Steady pace");
        assertThat(result.getImprovements()).containsExactly("Stamina: Add intervals");
        assertThat(result.getSuggestions()).containsExactly("Tempo Run: 20 min steady");
        assertThat(result.getSafety()).containsExactly("Hydrate well");
    }

    @Test
    void generateRecommendation_returnsDefaultWhenGeminiFails() {
        when(geminiService.getAnswer(anyString())).thenThrow(new RuntimeException("503 Unavailable"));

        Recommendation result = activityAIService.generateRecommendation(activity);

        assertThat(result.getActivityId()).isEqualTo("act-1");
        assertThat(result.getUserId()).isEqualTo("user-1");
        assertThat(result.getRecommendation()).isEqualTo("Unable to generate detailed analysis");
        assertThat(result.getSafety()).isNotEmpty();
    }

    @Test
    void generateRecommendation_returnsDefaultWhenCandidatesEmpty() {
        when(geminiService.getAnswer(anyString())).thenReturn("{\"candidates\":[]}");

        Recommendation result = activityAIService.generateRecommendation(activity);

        assertThat(result.getRecommendation()).isEqualTo("Unable to generate detailed analysis");
    }
}
