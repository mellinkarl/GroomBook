package com.groombook.backend.groomers;
import java.math.BigDecimal;

public record GroomerSearchResult(
  Long id, String businessName, double lat, double lng,
  double distanceKm, BigDecimal rating
) {}
