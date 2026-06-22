package com.footballnews.dto;

import lombok.Data;

import java.time.Instant;
import java.util.List;

public class NewsDto {

    @Data
    public static class Request {
        private String title;
        private String content;
    }

    @Data
    public static class Response implements java.io.Serializable {
        private Long id;
        private String title;
        private String content;
        private String coverImageUrl;
        private List<String> imageUrls;
        private Instant createdAt;
        private Instant updatedAt;
        private String authorName;
    }
}
