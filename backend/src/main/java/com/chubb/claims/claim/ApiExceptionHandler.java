package com.chubb.claims.claim;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.time.Instant;
import java.util.Map;


@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(ClaimNotFoundException.class)
    ResponseEntity<?> notFound(ClaimNotFoundException ex) { return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error("NOT_FOUND", ex.getMessage())); }
    @ExceptionHandler({IllegalStateException.class, IllegalArgumentException.class})
    ResponseEntity<?> badRequest(RuntimeException ex) { return ResponseEntity.badRequest().body(error("INVALID_OPERATION", ex.getMessage())); }
    private Map<String, Object> error(String code, String message) { return Map.of("timestamp", Instant.now(), "code", code, "message", message); }
}
