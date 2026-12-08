package org.service;

import org.model.Point;
import org.model.PointResult;
import org.storage.PointStorage;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class PointService {
    private final PointStorage storage;

    public PointService(PointStorage storage) {
        this.storage = storage;
    }

    public PointResult checkPoint(Point point) {
        validate(point);
        PointResult result = new PointResult(point, isHit(point));
        storage.add(result);
        return result;
    }

    private void validate(Point point) {
        if (!Double.isFinite(point.getX()) || point.getX() < -5 || point.getX() > 3) {
            throw new IllegalArgumentException("X должен быть от -5 до 3.");
        }
        if (!Double.isFinite(point.getY()) || point.getY() <= -5 || point.getY() >= 5) {
            throw new IllegalArgumentException("Y должен принадлежать интервалу (-5; 5).");
        }
        if (point.getR() < 1 || point.getR() > 5) {
            throw new IllegalArgumentException("R должен быть от 1 до 5.");
        }
    }

    private boolean isHit(Point point) {
        double x = point.getX();
        double y = point.getY();
        double r = point.getR();

        boolean circle = x >= 0 && y >= 0 && x * x + y * y <= r * r;
        boolean rectangle = x >= -r && x <= 0 && y >= -r / 2 && y <= 0;
        boolean triangle = x >= 0 && x <= r && y <= 0 && y >= (x - r) / 2;

        return circle || rectangle || triangle;
    }

    public List<PointResult> getResults() {
        return storage.getAll();
    }

    public Map<String, Long> getStatistics() {
        List<PointResult> results = storage.getAll();
        long total = results.size();
        long hits = results.stream().filter(PointResult::isHit).count();

        return Map.of("total", total, "hits", hits, "misses", total - hits);
    }
}
