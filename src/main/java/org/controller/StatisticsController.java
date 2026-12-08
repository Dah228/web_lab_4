package org.controller;

import org.service.PointService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {
    private final PointService pointService;

    public StatisticsController(PointService pointService) {
        this.pointService = pointService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Long>> getStatistics() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(pointService.getStatistics());
    }
}
