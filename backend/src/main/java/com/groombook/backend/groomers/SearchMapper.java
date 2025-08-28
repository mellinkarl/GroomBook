package com.groombook.backend.groomers;
import java.util.List;

public class SearchMapper {
  public static List<GroomerSearchResult> map(List<Object[]> rows) {
    return rows.stream().map(r -> new GroomerSearchResult(
      ((Number) r[0]).longValue(),
      (String) r[1],
      ((Number) r[2]).doubleValue(),
      ((Number) r[3]).doubleValue(),
      ((Number) r[4]).doubleValue(),
      (java.math.BigDecimal) r[5]
    )).toList();
  }
}
