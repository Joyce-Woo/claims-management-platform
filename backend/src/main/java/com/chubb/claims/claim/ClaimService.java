package com.chubb.claims.claim;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;


@Service
public class ClaimService {
    private final ClaimRepository repository;
    public ClaimService(ClaimRepository repository) { this.repository = repository; }

    public List<Claim> list() { return repository.findAll(); }
    public Claim get(long id) { return repository.findById(id).orElseThrow(() -> new ClaimNotFoundException(id)); }

    @Transactional public Claim create(ClaimDtos.CreateClaimRequest req) {
        return repository.save(new Claim(req.claimantName(), req.claimantEmail(), req.market(), req.type(),
                req.incidentDescription(), req.incidentDate(), req.estimatedLiability()));
    }
    @Transactional public Claim assign(long id, String officer) { Claim c = get(id); if (c.getStatus() != ClaimStatus.SUBMITTED && c.getStatus() != ClaimStatus.ASSIGNED) throw new IllegalStateException("Only submitted or assigned claims can be assigned."); c.assign(officer.trim()); return c; }
    @Transactional public Claim startReview(long id) { Claim c = get(id); if (c.getStatus() != ClaimStatus.ASSIGNED) throw new IllegalStateException("Claim must be assigned before review."); c.startReview(); return c; }
    @Transactional public Claim requestInformation(long id, String message) { Claim c = get(id); requireReview(c); c.requestInformation(message.trim()); return c; }
    @Transactional public Claim addInformation(long id, String information) {
        Claim c = get(id);
        if (c.getStatus() != ClaimStatus.INFORMATION_REQUESTED) throw new IllegalStateException("Additional information can only be submitted when requested.");
        c.addInformation(information.trim()); return c;
    }
    @Transactional public Claim approve(long id, double amount) {
        Claim c = get(id); requireReview(c);
        if (amount > c.getEstimatedLiability()) throw new IllegalArgumentException("Approved amount cannot exceed the estimated liability.");
        c.approve(amount); return c;
    }
    @Transactional public Claim reject(long id) { Claim c = get(id); requireReview(c); c.reject(); return c; }
    @Transactional public Claim settle(long id) { Claim c = get(id); if (c.getStatus() != ClaimStatus.APPROVED) throw new IllegalStateException("Only approved claims can be settled."); c.settle(); return c; }


    public DashboardSummary summary() {
        List<Claim> claims = list();
        long open = claims.stream().filter(c -> !terminal(c.getStatus())).count();
        long pending = claims.stream().filter(c -> c.getStatus() == ClaimStatus.SUBMITTED).count();
        long review = claims.stream().filter(c -> c.getStatus() == ClaimStatus.UNDER_REVIEW).count();
        long requested = claims.stream().filter(c -> c.getStatus() == ClaimStatus.INFORMATION_REQUESTED).count();
        long approved = claims.stream().filter(c -> c.getStatus() == ClaimStatus.APPROVED).count();
        double openLiability = claims.stream().filter(c -> !terminal(c.getStatus())).mapToDouble(Claim::getEstimatedLiability).sum();
        double approvedLiability = claims.stream().filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.SETTLED)
                .mapToDouble(c -> c.getApprovedAmount() == null ? 0 : c.getApprovedAmount()).sum();
        return new DashboardSummary(claims.size(), open, pending, review, requested, approved, openLiability, approvedLiability);
    }
    private boolean terminal(ClaimStatus s) { return s == ClaimStatus.REJECTED || s == ClaimStatus.SETTLED; }
    private void requireOpen(Claim c) { if (terminal(c.getStatus())) throw new IllegalStateException("This claim is already closed."); }
    private void requireReview(Claim c) { if (c.getStatus() != ClaimStatus.UNDER_REVIEW) throw new IllegalStateException("Claim must be under review before a decision."); }
    public record DashboardSummary(long totalClaims, long openClaims, long submitted, long underReview, long awaitingInformation, long approved, double outstandingEstimatedLiability, double approvedLiability) {}
}
