package com.example.claims.claim;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api")
public class ClaimController {
    private final ClaimService service;
    public ClaimController(ClaimService service) { this.service = service; }

    @GetMapping("/claims") public List<Claim> listClaims() { return service.list(); }
    @PostMapping("/claims") @ResponseStatus(HttpStatus.CREATED) public Claim create(@Valid @RequestBody ClaimDtos.CreateClaimRequest request) { return service.create(request); }
    @GetMapping("/claims/{id}") public Claim get(@PathVariable long id) { return service.get(id); }
    @PatchMapping("/claims/{id}/assign") public Claim assign(@PathVariable long id, @Valid @RequestBody ClaimDtos.AssignRequest req) { return service.assign(id, req.officerName()); }
    @PatchMapping("/claims/{id}/review") public Claim review(@PathVariable long id) { return service.startReview(id); }
    @PatchMapping("/claims/{id}/request-information") public Claim requestInfo(@PathVariable long id, @Valid @RequestBody ClaimDtos.InformationRequest req) { return service.requestInformation(id, req.message()); }
    @PatchMapping("/claims/{id}/additional-information") public Claim addInfo(@PathVariable long id, @Valid @RequestBody ClaimDtos.AdditionalInformation req) { return service.addInformation(id, req.information()); }
    @PatchMapping("/claims/{id}/approve") public Claim approve(@PathVariable long id, @Valid @RequestBody ClaimDtos.ApproveRequest req) { return service.approve(id, req.approvedAmount()); }
    @PatchMapping("/claims/{id}/reject") public Claim reject(@PathVariable long id) { return service.reject(id); }
    @PatchMapping("/claims/{id}/settle") public Claim settle(@PathVariable long id) { return service.settle(id); }
    @GetMapping("/dashboard/summary") public ClaimService.DashboardSummary summary() { return service.summary(); }
    @GetMapping("/dashboard/officers") public List<ClaimService.OfficerWorkload> officerWorkload() { return service.officerWorkload(); }
}
