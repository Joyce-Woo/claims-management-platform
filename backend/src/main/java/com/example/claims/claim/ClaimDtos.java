
package com.example.claims.claim;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public final class ClaimDtos {
    private ClaimDtos() {}

    public record CreateClaimRequest(
            @NotBlank String claimantName,
            @Email @NotBlank String claimantEmail,
            @NotBlank String market,
            @NotBlank @Pattern(regexp = "[A-Za-z]{3}") String currency,
            @NotNull ClaimType type,
            @NotBlank @Size(max = 2000) String incidentDescription,
            @NotNull Instant incidentDate,
            @NotNull @DecimalMin("0.00") @Digits(integer = 17, fraction = 2)
            BigDecimal estimatedLiability
    ) {}

    public record AssignRequest(
            @NotBlank String officerName
    ) {}

    public record InformationRequest(
            @NotBlank String message
    ) {}

    public record AdditionalInformation(
            @NotBlank String information
    ) {}

    public record ApproveRequest(
            @NotNull @DecimalMin("0.00") @Digits(integer = 17, fraction = 2)
            BigDecimal approvedAmount
    ) {}
}
