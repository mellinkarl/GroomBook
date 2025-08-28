package com.groombook.backend.auth;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.Map;

@Service
public class JwtService {
    private final Key key = Keys.hmacShaKeyFor(
        System.getenv().getOrDefault("JWT_SECRET",
        "dev-secret-min-32chars-dev-secret-min-32c").getBytes()
    );

    public String generate(String subject, Map<String,Object> claims, long ttlSeconds) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
            .setClaims(claims)
            .setSubject(subject)
            .setIssuedAt(new Date(now))
            .setExpiration(new Date(now + ttlSeconds * 1000))
            .signWith(key, SignatureAlgorithm.HS256)
            .compact();
    }

    public Jws<Claims> parse(String token) {
    return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
    }
}
}