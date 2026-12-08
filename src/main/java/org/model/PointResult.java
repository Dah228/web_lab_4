package org.model;

import java.time.Instant;

public class PointResult extends Point {
    private final boolean hit;
    private final String timestamp;

    public PointResult(Point point, boolean hit) {
        super(point.getX(), point.getY(), point.getR());
        this.hit = hit;
        this.timestamp = Instant.now().toString();
    }

    public boolean isHit() {
        return hit;
    }

    public String getTimestamp() {
        return timestamp;
    }
}
