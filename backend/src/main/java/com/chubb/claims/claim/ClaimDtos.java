package com.chubb.claims.claim;

import jakarta.validation.constraints.*;
import java.time.Instant;


public final class ClaimDtos {
    private ClaimDtos() {}

    public record CreateClaimRequest(
            @NotBlank String claimantName,
            @Email @NotBlank String claimantEmail,
            @NotBlank String market,
            @NotNull ClaimType type,
            @NotBlank @Size(max = 2000) String incidentDescription,
            @NotNull Instant incidentDate,
            @PositiveOrZero double estimatedLiability) {}
    public record AssignRequest(@NotBlank String officerName) {}
    public record InformationRequest(@NotBlank String message) {}
    public record AdditionalInformation(@NotBlank String information) {}
    public record ApproveRequest(@PositiveOrZero double approvedAmount) {}
}
