package com.groombook.backend.groomers;

import com.groombook.backend.common.ServiceCode;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class GroomerSearchService {
  private final GroomerProfileRepository repo;
  public GroomerSearchService(GroomerProfileRepository repo){ this.repo = repo; }

  public List<GroomerSearchResult> search(double lat, double lng, double radiusKm, List<ServiceCode> services, int limit){
    var rows = repo.rawSearch(
      lat, lng, radiusKm,
      services.stream().map(Enum::name).toArray(String[]::new),
      services.size(), limit
    );
    return SearchMapper.map(rows);
  }
}
