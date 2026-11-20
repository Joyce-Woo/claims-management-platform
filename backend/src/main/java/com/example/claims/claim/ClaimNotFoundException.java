package com.example.claims.claim;
public class ClaimNotFoundException extends RuntimeException {
    public ClaimNotFoundException(long id) { super("Claim " + id + " was not found."); }
}
