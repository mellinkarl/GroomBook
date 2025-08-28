package com.groombook.backend.groomers;

import com.groombook.backend.common.ServiceCode;
import jakarta.persistence.*;

@Entity @Table(name="groomer_services")
public class GroomerService {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;

  @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="groomer_id")
  private GroomerProfile groomer;

  @Enumerated(EnumType.STRING) @Column(name="service_code")
  private ServiceCode serviceCode;

  private Integer priceMin; private Integer priceMax; private Integer durationMin;

  // getters/setters
}
