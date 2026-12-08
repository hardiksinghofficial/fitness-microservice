package com.aiservice.aiservice.service;

import com.aiservice.aiservice.model.Activity;
import com.aiservice.aiservice.model.Recommendation;
import com.aiservice.aiservice.repository.RecommendationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityMessageListenerTest {

    @Mock
    private ActivityAIService aiService;

    @Mock
    private RecommendationRepository recommendationRepository;

    @InjectMocks
    private ActivityMessageListener listener;

    @Test
    void processActivity_generatesAndSavesRecommendationOnce() {
        Activity activity = new Activity();
        activity.setId("act-42");

        Recommendation recommendation = Recommendation.builder()
                .activityId("act-42")
                .recommendation("Good job")
                .build();

        when(aiService.generateRecommendation(activity)).thenReturn(recommendation);

        listener.processActivity(activity);

        verify(aiService, times(1)).generateRecommendation(activity);
        verify(recommendationRepository, times(1)).save(recommendation);
    }
}
