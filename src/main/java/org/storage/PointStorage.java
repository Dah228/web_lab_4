package org.storage;

import jakarta.servlet.ServletContext;
import org.model.PointResult;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
public class PointStorage {
    private static final String ATTRIBUTE = PointStorage.class.getName() + ".results";

    private final ServletContext context;

    public PointStorage(ServletContext context) {
        this.context = context;
        synchronized (context) {
            if (context.getAttribute(ATTRIBUTE) == null) {
                context.setAttribute(ATTRIBUTE, new ArrayList<PointResult>());
            }
        }
    }

    @SuppressWarnings("unchecked")
    private List<PointResult> results() {
        return (List<PointResult>) context.getAttribute(ATTRIBUTE);
    }

    public void add(PointResult result) {
        synchronized (context) {
            results().add(result);
        }
    }

    public List<PointResult> getAll() {
        synchronized (context) {
            return List.copyOf(results());
        }
    }
}
