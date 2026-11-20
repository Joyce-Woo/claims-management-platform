
package com.example.claims.claim;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "claims")
public class Claim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String claimantName;

    @Column(nullable = false)
    private String claimantEmail;

    @Column(nullable = false)
    private String market;

    @Column(nullable = false, length = 3)
    private String currency;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClaimType type;

    @Column(nullable = false, length = 2000)
    private String incidentDescription;

    @Column(nullable = false)
    private Instant incidentDate;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal estimatedLiability;

    @Column(precision = 19, scale = 2)
    private BigDecimal approvedAmount;

    private String assignedOfficer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClaimStatus status = ClaimStatus.SUBMITTED;

    private String additionalInformation;
    private String informationRequest;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    protected Claim() {}

    public Claim(
            String claimantName,
            String claimantEmail,
            String market,
            String currency,
            ClaimType type,
            String incidentDescription,
            Instant incidentDate,
            BigDecimal estimatedLiability) {

        this.claimantName = claimantName;
        this.claimantEmail = claimantEmail;
        this.market = market;
        this.currency = currency;
        this.type = type;
        this.incidentDescription = incidentDescription;
        this.incidentDate = incidentDate;
        this.estimatedLiability = estimatedLiability;
    }

    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getClaimantName() { return claimantName; }
    public String getClaimantEmail() { return claimantEmail; }
    public String getMarket() { return market; }
    public String getCurrency() { return currency; }
    public ClaimType getType() { return type; }
    public String getIncidentDescription() { return incidentDescription; }
    public Instant getIncidentDate() { return incidentDate; }
    public BigDecimal getEstimatedLiability() { return estimatedLiability; }
    public BigDecimal getApprovedAmount() { return approvedAmount; }
    public String getAssignedOfficer() { return assignedOfficer; }
    public ClaimStatus getStatus() { return status; }
    public String getAdditionalInformation() { return additionalInformation; }
    public String getInformationRequest() { return informationRequest; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void assign(String officer) {
        this.assignedOfficer = officer;
        this.status = ClaimStatus.ASSIGNED;
    }

    public void startReview() {
        this.status = ClaimStatus.UNDER_REVIEW;
    }

    public void requestInformation(String request) {
        this.informationRequest = request;
        this.status = ClaimStatus.INFORMATION_REQUESTED;
    }

    public void addInformation(String information) {
        this.additionalInformation = information;
        this.informationRequest = null;
        this.status = ClaimStatus.UNDER_REVIEW;
    }

    public void approve(BigDecimal amount) {
        this.approvedAmount = amount;
        this.status = ClaimStatus.APPROVED;
    }

    public void reject() {
        this.status = ClaimStatus.REJECTED;
    }

    public void settle() {
        this.status = ClaimStatus.SETTLED;
    }
}
