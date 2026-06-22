package com.footballnews.service;

import com.footballnews.dto.NewsDto;
import com.footballnews.entity.News;
import com.footballnews.entity.User;
import com.footballnews.repository.NewsRepository;
import com.footballnews.repository.UserRepository;
import com.footballnews.websocket.NewsWebSocketHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class NewsService {

    private final NewsRepository newsRepository;
    private final UserRepository userRepository;
    private final MinioService minioService;
    private final RedisTemplate<String, Object> redisTemplate;
    private final NewsWebSocketHandler webSocketHandler;

    private static final String NEWS_CACHE_PREFIX = "news:";
    private static final long CACHE_TTL_MINUTES = 10;

    @Transactional(readOnly = true)
    public Page<NewsDto.Response> getAllNews(int page, int size) {
        Page<News> newsPage = newsRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
        return newsPage.map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public NewsDto.Response getNewsById(Long id) {
        String cacheKey = NEWS_CACHE_PREFIX + id;
        try {
            Object cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached instanceof NewsDto.Response response) {
                log.debug("Cache hit for news id={}", id);
                return response;
            }
        } catch (Exception e) {
            log.warn("Redis unavailable, skipping cache read for news id={}: {}", id, e.getMessage());
        }

        News news = newsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("News not found with id: " + id));

        if (news.getImageUrls() != null) {
            news.getImageUrls().size();
        }

        NewsDto.Response response = toResponse(news);
        try {
            redisTemplate.opsForValue().set(cacheKey, response, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
        } catch (Exception e) {
            log.warn("Redis unavailable, skipping cache write for news id={}: {}", id, e.getMessage());
        }
        return response;
    }

    @Transactional
    public NewsDto.Response createNews(NewsDto.Request request,
                                       MultipartFile coverImage,
                                       List<MultipartFile> images,
                                       String authorUsername) {
        User author = userRepository.findByUsername(authorUsername)
                .orElseThrow(() -> new RuntimeException("User not found"));

        News news = News.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .author(author)
                .imageUrls(new ArrayList<>())
                .build();

        if (coverImage != null && !coverImage.isEmpty()) {
            news.setCoverImageUrl(minioService.uploadFile(coverImage));
        }

        if (images != null) {
            for (MultipartFile img : images) {
                if (!img.isEmpty()) {
                    news.getImageUrls().add(minioService.uploadFile(img));
                }
            }
        }

        News saved = newsRepository.save(news);
        NewsDto.Response response = toResponse(saved);
        webSocketHandler.broadcastNewsUpdate("NEW_NEWS", response);
        return response;
    }

    @Transactional
    public NewsDto.Response updateNews(Long id,
                                       NewsDto.Request request,
                                       MultipartFile coverImage,
                                       List<MultipartFile> images) {
        News news = newsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("News not found with id: " + id));

        if (request.getTitle() != null) news.setTitle(request.getTitle());
        if (request.getContent() != null) news.setContent(request.getContent());

        if (coverImage != null && !coverImage.isEmpty()) {
            if (news.getCoverImageUrl() != null) {
                minioService.deleteFile(news.getCoverImageUrl());
            }
            news.setCoverImageUrl(minioService.uploadFile(coverImage));
        }

        if (images != null && !images.isEmpty()) {
            if (news.getImageUrls() == null) news.setImageUrls(new ArrayList<>());
            for (MultipartFile img : images) {
                if (!img.isEmpty()) {
                    news.getImageUrls().add(minioService.uploadFile(img));
                }
            }
        }

        News saved = newsRepository.save(news);

        try {
            redisTemplate.delete(NEWS_CACHE_PREFIX + id);
        } catch (Exception e) {
            log.warn("Redis unavailable, skipping cache invalidation for news id={}", id);
        }

        NewsDto.Response response = toResponse(saved);
        webSocketHandler.broadcastNewsUpdate("UPDATE_NEWS", response);
        return response;
    }

    @Transactional
    public void deleteNews(Long id) {
        News news = newsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("News not found with id: " + id));

        if (news.getCoverImageUrl() != null) minioService.deleteFile(news.getCoverImageUrl());
        if (news.getImageUrls() != null) news.getImageUrls().forEach(minioService::deleteFile);

        newsRepository.delete(news);

        try {
            redisTemplate.delete(NEWS_CACHE_PREFIX + id);
        } catch (Exception e) {
            log.warn("Redis unavailable, skipping cache invalidation on delete for news id={}", id);
        }

        webSocketHandler.broadcastNewsUpdate("DELETE_NEWS", id);
    }

    private NewsDto.Response toResponse(News news) {
        NewsDto.Response r = new NewsDto.Response();
        r.setId(news.getId());
        r.setTitle(news.getTitle());
        r.setContent(news.getContent());
        r.setCoverImageUrl(news.getCoverImageUrl());
        r.setImageUrls(news.getImageUrls() != null ? new ArrayList<>(news.getImageUrls()) : new ArrayList<>());
        r.setCreatedAt(news.getCreatedAt());
        r.setUpdatedAt(news.getUpdatedAt());
        try {
            if (news.getAuthor() != null) {
                r.setAuthorName(news.getAuthor().getUsername());
            }
        } catch (Exception e) {
            log.warn("Could not load author for news id={}", news.getId());
        }
        return r;
    }
}
