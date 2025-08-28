package com.groombook.backend.groomers;

import com.groombook.backend.common.ServiceCode;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import org.springframework.web.bind.annotation.CrossOrigin;

@RestController
@RequestMapping("/api/v1/groomers")
public class GroomerSearchController {
  private final GroomerSearchService svc;
  public GroomerSearchController(GroomerSearchService svc){ this.svc = svc; }

  @GetMapping("/search")
  public List<GroomerSearchResult> search(
      @RequestParam double lat,
      @RequestParam double lng,
      @RequestParam(defaultValue = "10") double radiusKm,
      @RequestParam List<ServiceCode> services,
      @RequestParam(defaultValue = "50") int limit
  ){
    return svc.search(lat, lng, radiusKm, services == null ? List.of() : services, limit);
  }
}
