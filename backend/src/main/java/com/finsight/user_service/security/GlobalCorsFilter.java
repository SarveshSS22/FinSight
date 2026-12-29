package com.finsight.user_service.security;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;
import java.util.regex.Pattern;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class GlobalCorsFilter implements Filter, Ordered {

    private static final Set<String> ALLOWED_ORIGINS = Set.of(
        "https://finsiight.netlify.app"
    );

    private static final Pattern LOCALHOST_PATTERN =
        Pattern.compile("^http://(localhost|127\\.0\\.0\\.1)(:\\d+)?$");

    private final String configuredOrigin;

    public GlobalCorsFilter(@Value("${FRONTEND_URL:}") String frontendUrl) {
        this.configuredOrigin = frontendUrl == null
            ? ""
            : frontendUrl.trim().replaceAll("/+$", "");
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }

    private boolean isAllowedOrigin(String origin) {
        if (origin == null || origin.isBlank()) {
            return false;
        }
        String cleanOrigin = origin.trim().replaceAll("/+$", "");
        if (ALLOWED_ORIGINS.contains(cleanOrigin)) {
            return true;
        }
        if (!configuredOrigin.isEmpty() && configuredOrigin.equals(cleanOrigin)) {
            return true;
        }
        return LOCALHOST_PATTERN.matcher(cleanOrigin).matches();
    }

    @Override
    public void doFilter(ServletRequest req, ServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest request = (HttpServletRequest) req;
        HttpServletResponse response = (HttpServletResponse) res;

        String origin = request.getHeader("Origin");
        boolean allowed = isAllowedOrigin(origin);

        if (allowed) {
            response.setHeader("Access-Control-Allow-Origin", origin);
            response.setHeader("Vary", "Origin");
            response.setHeader("Access-Control-Allow-Credentials", "true");
            response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
            response.setHeader("Access-Control-Allow-Headers",
                "Authorization, Content-Type, Accept, Origin, X-Requested-With");
            response.setHeader("Access-Control-Expose-Headers", "Authorization");
            response.setHeader("Access-Control-Max-Age", "3600");
        }

        if ("OPTIONS".equalsIgnoreCase(request.getMethod()) && origin != null) {
            response.setStatus(allowed ? HttpServletResponse.SC_OK : HttpServletResponse.SC_FORBIDDEN);
            return;
        }

        chain.doFilter(req, res);
    }
}