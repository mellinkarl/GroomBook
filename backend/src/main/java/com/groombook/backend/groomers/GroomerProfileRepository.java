package com.groombook.backend.groomers;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface GroomerProfileRepository extends JpaRepository<GroomerProfile, Long> {

  @Query(value = """
  with filtered as (
    select gp.*,
      (6371 * acos(
        cos(radians(:lat)) * cos(radians(gp.lat)) *
        cos(radians(gp.lng) - radians(:lng)) +
        sin(radians(:lat)) * sin(radians(gp.lat))
      )) as distance_km
    from groomer_profiles gp
  ), covering as (
    select gs.groomer_id
    from groomer_services gs
    where gs.service_code = any(:services)
    group by gs.groomer_id
    having count(distinct gs.service_code) = :servicesCount
  )
  select f.id, f.business_name, f.lat, f.lng, f.distance_km, f.rating
  from filtered f
  join covering c on c.groomer_id = f.id
  where f.distance_km <= :radiusKm
  order by f.distance_km asc
  limit :limit
  """, nativeQuery = true)
  List<Object[]> rawSearch(
      @Param("lat") double lat,
      @Param("lng") double lng,
      @Param("radiusKm") double radiusKm,
      @Param("services") String[] services,
      @Param("servicesCount") int servicesCount,
      @Param("limit") int limit
  );
}
