package com.example.claims.claim;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ClaimServiceTest {

    @Autowired
    ClaimService service;

    @Autowired
    ClaimRepository repository;

    @BeforeEach
    void cleanDatabase() {
        repository.deleteAll();
    }

    private Claim createClaim() {
        return service.create(new ClaimDtos.CreateClaimRequest(
                "Test Claimant",
                "test@example.com",
                "Malaysia",
                "MYR",
                ClaimType.MOTOR,
                "Minor collision at junction",
                Instant.now(),
                new BigDecimal("5000.00")
        ));
    }

    @Test
    void claimCanBeAssignedReviewedAndApproved() {
        Claim claim = createClaim();

        service.assign(claim.getId(), "Officer One");
        service.startReview(claim.getId());

        Claim approved = service.approve(
                claim.getId(),
                new BigDecimal("3500.00")
        );

        assertEquals(ClaimStatus.APPROVED, approved.getStatus());
        assertEquals(
                0,
                approved.getApprovedAmount().compareTo(new BigDecimal("3500.00"))
        );
    }

    @Test
    void approvalAboveEstimateIsRejected() {
        Claim claim = createClaim();

        service.assign(claim.getId(), "Officer One");
        service.startReview(claim.getId());

        assertThrows(
                IllegalArgumentException.class,
                () -> service.approve(claim.getId(), new BigDecimal("5500.00"))
        );
    }

    @Test
    void cannotSettleClaimBeforeApproval() {
        Claim claim = createClaim();

        assertThrows(
                IllegalStateException.class,
                () -> service.settle(claim.getId())
        );
    }

    @Test
    void currencyIsStoredInUppercase() {
        Claim claim = service.create(new ClaimDtos.CreateClaimRequest(
                "Test Claimant",
                "test@example.com",
                "Malaysia",
                "myr",
                ClaimType.MOTOR,
                "Minor collision at junction",
                Instant.now(),
                new BigDecimal("1000.00")
        ));

        assertEquals("MYR", claim.getCurrency());
    }

    @Test
    void claimantCanSubmitAdditionalInformation() {
        Claim claim = createClaim();

        service.assign(claim.getId(), "Officer Two");
        service.startReview(claim.getId());

        service.requestInformation(
                claim.getId(),
                "Please provide photos of the vehicle damage."
        );

        Claim updated = service.addInformation(
                claim.getId(),
                "I have provided the vehicle damage photos."
        );

        assertEquals(ClaimStatus.UNDER_REVIEW, updated.getStatus());

        assertEquals(
                "I have provided the vehicle damage photos.",
                updated.getAdditionalInformation()
        );

        assertNull(updated.getInformationRequest());
    }

    @Test
    void officerWorkloadCountsClaimsCorrectly() {
        Claim first = createClaim();
        Claim second = createClaim();

        service.assign(first.getId(), "Test Officer");
        service.startReview(first.getId());

        service.assign(second.getId(), "Test Officer");
        service.startReview(second.getId());
        service.approve(second.getId(), new BigDecimal("3000.00"));

        var workload = service.officerWorkload();

        var officer = workload.stream()
                .filter(w -> w.officerName().equals("Test Officer"))
                .findFirst()
                .orElseThrow();

        assertEquals(2, officer.totalAssignedClaims());
        assertEquals(1, officer.underReview());
        assertEquals(0, officer.awaitingInformation());
        assertEquals(1, officer.approved());
    }
}
