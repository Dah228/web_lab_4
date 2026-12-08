package org.model;

public class Point {
    private final double x;
    private final double y;
    private final int r;

    public Point(double x, double y, int r) {
        this.x = x;
        this.y = y;
        this.r = r;
    }

    public double getX() {
        return x;
    }

    public double getY() {
        return y;
    }

    public int getR() {
        return r;
    }
}
