package org.controller;

import org.model.Point;
import org.model.PointResult;
import org.service.PointService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/api/points")
public class PointController {
    private final PointService pointService;

    public PointController(PointService pointService) {
        this.pointService = pointService;
    }

    @GetMapping
    public ResponseEntity<List<PointResult>> getResults() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(pointService.getResults());
    }

    @GetMapping("/check")
    public ResponseEntity<PointResult> checkPoint(
            @RequestParam("x") double x,
            @RequestParam("y") double y,
            @RequestParam("r") int r) {
        try {
            PointResult result = pointService.checkPoint(new Point(x, y, r));
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.noStore())
                    .body(result);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage());
        }
    }
}
