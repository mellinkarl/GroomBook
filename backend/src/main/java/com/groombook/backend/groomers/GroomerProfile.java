package com.groombook.backend.groomers;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name="groomer_profiles")
public class GroomerProfile {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    @Column(name="business_name", nullable=false)
    private String businessName;

    private String bio;
    private Integer yearsExp;
    private Double lat;
    private Double lng;

    @Column(precision=2, scale=1)
    private BigDecimal rating;

    // getters/setters
    public Long getId(){ return id; }
    public String getBusinessName(){ return businessName; }
    public void setBusinessName(String s){ businessName = s; }
    public String getBio(){ return bio; }
    public void setBio(String s){ bio = s; }
    public Integer getYearsExp(){ return yearsExp; }
    public void setYearsExp(Integer v){ yearsExp = v; }
    public Double getLat(){ return lat; }
    public void setLat(Double v){ lat = v; }
    public Double getLng(){ return lng; }
    public void setLng(Double v){ lng = v; }
    public BigDecimal getRating(){ return rating; }
    public void setRating(BigDecimal v){ rating = v; }
}
