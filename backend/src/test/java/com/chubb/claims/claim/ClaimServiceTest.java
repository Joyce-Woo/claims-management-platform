package com.chubb.claims.claim;


import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import java.time.Instant;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ClaimServiceTest {
    @Autowired ClaimService service;

    private Claim createClaim() {
        return service.create(new ClaimDtos.CreateClaimRequest("Test Claimant", "test@example.com", "Malaysia", ClaimType.MOTOR,
                "Minor collision at junction", Instant.now(), 5000));
    }

    @Test void claimCanBeAssignedReviewedAndApproved() {
        Claim claim = createClaim();
        service.assign(claim.getId(), "Officer One");
        service.startReview(claim.getId());
        Claim approved = service.approve(claim.getId(), 3500);
        assertEquals(ClaimStatus.APPROVED, approved.getStatus());
        assertEquals(3500, approved.getApprovedAmount());
    }

    @Test void approvalAboveEstimateIsRejected() {
        Claim claim = createClaim();
        service.assign(claim.getId(), "Officer One");
        service.startReview(claim.getId());
        assertThrows(IllegalArgumentException.class, () -> service.approve(claim.getId(), 5500));
    }

    @Test void cannotSettleClaimBeforeApproval() {
        Claim claim = createClaim();
        assertThrows(IllegalStateException.class, () -> service.settle(claim.getId()));
    }
}
