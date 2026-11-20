import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Claim {
  id: number; 
  claimantName: string; 
  claimantEmail: string; 
  market: string; 
  type: 'MOTOR' | 'PROPERTY';
  incidentDescription: string; 
  incidentDate: string; 
  estimatedLiability: number; 
  approvedAmount?: number;
  assignedOfficer?: string; 
  status: string; 
  outstandingEstimatedLiabilityByCurrency: Record<string, number>;
  approvedLiabilityByCurrency: Record<string, number>;
  currency: string;
  informationRequest?: string;
  additionalInformation?: string;
}
interface Summary { 
  totalClaims: number; 
  openClaims: number; 
  submitted: number; 
  underReview: number; 
  awaitingInformation: number; 
  approved: number; 
  outstandingEstimatedLiabilityByCurrency: Record<string, number>;
  approvedLiabilityByCurrency: Record<string, number>; 
}

@Component({
  selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule], template: `
<div class="shell">
  <header class="topbar"><div class="brand"><div class="mark">C</div><div><b>Claims Portal</b><small>Claims Management Workspace</small></div></div>
    <div class="role-switch"><button [class.active]="role==='claimant'" (click)="role='claimant'">Claimant</button><button [class.active]="role==='staff'" (click)="role='staff'">Claims Staff</button></div>
  </header>
  <main>
    <div class="hero"><div><p class="eyebrow">{{ role==='staff' ? 'CLAIMS OPERATIONS' : 'CUSTOMER PORTAL' }}</p><h1>{{ role==='staff' ? 'Claims overview' : 'Report & track a claim' }}</h1><p class="muted">{{ role==='staff' ? 'Review incoming claims and manage your team’s workload.' : 'Submit an incident and follow your claim progress.' }}</p></div><button class="refresh" (click)="refresh()">↻ Refresh</button></div>
    <p class="notice" *ngIf="error">{{error}}</p><p class="notice success" *ngIf="success">{{success}}</p>
    <section *ngIf="role==='claimant'" class="two-col">
      <div class="panel"><h2>Submit a new claim</h2><form (ngSubmit)="submitClaim()">
        <label>Full name<input required [(ngModel)]="form.claimantName" name="claimantName" placeholder="Your name"></label>
        <label>Email address<input required type="email" [(ngModel)]="form.claimantEmail" name="claimantEmail" placeholder="name@email.com"></label>
        <div class="inline"><label>Market<select [(ngModel)]="form.market" name="market"><option>Malaysia</option><option>Singapore</option><option>Thailand</option><option>Hong Kong</option><option>Indonesia</option><option>Australia</option></select></label><label>Claim type<select [(ngModel)]="form.type" name="type"><option value="MOTOR">Motor</option><option value="PROPERTY">Property</option></select></label></div>
        <label>Incident date<input required type="datetime-local" [(ngModel)]="form.incidentDate" name="incidentDate"></label>
        <label>Estimated amount (MYR)<input required type="number" min="0" [(ngModel)]="form.estimatedLiability" name="estimatedLiability"></label>
        <label>Incident details<textarea required rows="4" [(ngModel)]="form.incidentDescription" name="incidentDescription" placeholder="Tell us what happened..."></textarea></label>
        <button class="primary" type="submit" [disabled]="busy">{{busy?'Submitting...':'Submit claim'}}</button>
      </form></div>
      <div class="panel"><h2>Track my claims</h2><label>Email used to submit<input [(ngModel)]="trackEmail" placeholder="Your email address"></label><button class="secondary" (click)="filterMyClaims()">Find claims</button><div class="claim-list"><article class="claim-row" *ngFor="let c of myClaims"><div><b>Claim #{{c.id}}</b><span class="pill" [class]="'pill '+c.status">{{pretty(c.status)}}</span><p>{{c.type}} · {{c.market}}</p><p *ngIf="c.informationRequest"><b>Requested:</b> {{c.informationRequest}}</p><div class="reply" *ngIf="c.status==='INFORMATION_REQUESTED'"><textarea [(ngModel)]="infoInputs[c.id]" placeholder="Provide requested information"></textarea><button class="secondary" (click)="respondInformation(c)"><small>Submit information</small></button></div></div><strong>{{c.estimatedLiability|currency:'MYR':'symbol':'1.0-0'}}</strong></article><p class="empty" *ngIf="myClaims.length===0">Enter your email to see your claims.</p></div></div>
    </section>
    <section *ngIf="role==='staff'">
      <div class="stats"><div class="stat"><small>Total claims</small><b>{{summary.totalClaims}}</b></div><div class="stat"><small>Open claims</small><b>{{summary.openClaims}}</b></div><div class="stat"><small>Under review</small><b>{{summary.underReview}}</b></div><div class="stat"><small>Waiting for info</small><b>{{summary.awaitingInformation}}</b></div><div class="stat exposure"><small>Outstanding estimate</small><b>
      <div class="stat exposure">
        <small>Outstanding estimate</small>

        <b *ngFor="let item of summary.outstandingEstimatedLiabilityByCurrency | keyvalue">
          {{item.key}} {{item.value | number:'1.2-2'}}
        </b>

        <b *ngIf="!objectKeys(summary.outstandingEstimatedLiabilityByCurrency).length">
          No outstanding liability
        </b>
      </div>

      <div class="stat exposure">
        <small>Approved liability</small>

        <b *ngFor="let item of summary.approvedLiabilityByCurrency | keyvalue">
          {{item.key}} {{item.value | number:'1.2-2'}}
        </b>

        <b *ngIf="!objectKeys(summary.approvedLiabilityByCurrency).length">
          No approved liability
        </b>
      </div>
            
      </b></div></div>
      <div class="panel"><div class="table-head"><h2>Claims queue</h2><select [(ngModel)]="statusFilter"><option value="ALL">All statuses</option><option>SUBMITTED</option><option>ASSIGNED</option><option>UNDER_REVIEW</option><option>INFORMATION_REQUESTED</option><option>APPROVED</option><option>REJECTED</option><option>SETTLED</option></select></div>
      <div class="claim-list"><article class="claim-row staff-row" *ngFor="let c of filteredClaims()"><div class="claim-main"><div class="claim-title"><b>Claim #{{c.id}} · {{c.claimantName}}</b><span class="pill" [class]="'pill '+c.status">{{pretty(c.status)}}</span></div><p>{{c.type}} · {{c.market}} · {{c.claimantEmail}}</p><p>{{c.incidentDescription}}</p><small>Officer: {{c.assignedOfficer||'Unassigned'}} · Estimated: {{c.estimatedLiability|currency:'MYR':'symbol':'1.0-0'}}</small></div>
      <div class="actions">
        <button *ngIf="c.status==='SUBMITTED'" (click)="assign(c)">
          <small>Assign</small>
        </button>

        <button *ngIf="c.status==='ASSIGNED'" (click)="review(c)">
          <small>Start review</small>
        </button>

        <button *ngIf="c.status==='UNDER_REVIEW'" (click)="askInfo(c)">
          <small>Request info</small>
        </button>

        <button *ngIf="c.status==='UNDER_REVIEW'" (click)="approve(c)">
          <small>Approve</small>
        </button>

        <button *ngIf="c.status==='UNDER_REVIEW'" class="danger" (click)="reject(c)">
          <small>Reject</small>
        </button>

        <button *ngIf="c.status==='APPROVED'" (click)="settle(c)">
          <small>Settle</small>
        </button>

        <button (click)="view(c)">
          <small>Details</small>
        </button>
      </div>

      <div class="assign-panel" *ngIf="assigningClaimId === c.id">
        <label class="assign-label">Assign claim to</label>

        <input
          class="officer-input"
          type="text"
          [(ngModel)]="officerName"
          placeholder="Enter officer name"
        />

        <div class="assign-actions">
          <button class="confirm-btn" (click)="confirmAssign()">
            Confirm Assignment
          </button>

          <button class="cancel-btn" (click)="cancelAssign()">
            Cancel
          </button>
        </div>
      </div>

      <div class="assign-panel" *ngIf="informationClaimId === c.id">
        <label class="assign-label">Information needed</label>

        <textarea
          class="officer-input"
          [(ngModel)]="informationMessage"
          placeholder="Explain what additional information is required"
          rows="3"
        ></textarea>

        <div class="assign-actions">
          <button class="confirm-btn" (click)="confirmRequestInformation()">
            Send Request
          </button>

          <button class="cancel-btn" (click)="cancelRequestInformation()">
            Cancel
          </button>
        </div>
      </div>

      <div class="assign-panel" *ngIf="approvalClaimId === c.id">
        <label class="assign-label">Approved amount (MYR)</label>

        <input
          class="officer-input"
          type="number"
          min="0"
          step="0.01"
          [(ngModel)]="approvalAmount"
          placeholder="Enter approved amount"
        />

        <div class="assign-actions">
          <button class="confirm-btn" (click)="confirmApprove()">
            Confirm Approval
          </button>

          <button class="cancel-btn" (click)="cancelApprove()">
            Cancel
          </button>
        </div>
      </div>

      <div class="assign-panel" *ngIf="confirmationClaimId === c.id">
        <p class="assign-label">
          Are you sure you want to
          {{ confirmationAction === 'reject' ? 'reject' : 'settle' }}
          claim #{{ c.id }}?
        </p>

        <div class="assign-actions">
          <button class="confirm-btn" (click)="confirmClaimAction()">
            Confirm
          </button>

          <button class="cancel-btn" (click)="cancelClaimAction()">
            Cancel
          </button>
        </div>
      </div>

      <div class="details-overlay" *ngIf="selectedClaim as c">
        <div class="details-panel">
          <div class="details-header">
            <div>
              <h3>Claim #{{ c.id }}</h3>
              <span class="status">{{ pretty(c.status) }}</span>
            </div>

            <button class="close-btn" (click)="closeDetails()">×</button>
          </div>

          <div class="details-content">
            <div class="detail-item">
              <label>Claimant Name</label>
              <p>{{ c.claimantName }}</p>
            </div>

            <div class="detail-item">
              <label>Email</label>
              <p>{{ c.claimantEmail }}</p>
            </div>

            <div class="detail-item">
              <label>Market</label>
              <p>{{ c.market }}</p>
            </div>

            <div class="detail-item">
              <label>Claim Type</label>
              <p>{{ c.type }}</p>
            </div>

            <div class="detail-item">
              <label>Incident Date</label>
              <p>{{ c.incidentDate | date:'mediumDate' }}</p>
            </div>

            <div class="detail-item">
              <label>Estimated Liability</label>
              <p>{{ c.currency }} {{ c.estimatedLiability }}</p>
            </div>

            <div class="detail-item">
              <label>Approved Amount</label>
              <p>{{ c.approvedAmount ?? 'Not approved' }}</p>
            </div>

            <div class="detail-item">
              <label>Assigned Officer</label>
              <p>{{ c.assignedOfficer || 'Unassigned' }}</p>
            </div>

            <div class="detail-item full-width">
              <label>Incident Description</label>
              <p>{{ c.incidentDescription }}</p>
            </div>

            <div class="detail-item full-width">
              <label>Information Requested</label>
              <p>{{ c.informationRequest || 'None' }}</p>
            </div>

            <div class="detail-item full-width">
              <label>Additional Information</label>
              <p>{{ c.additionalInformation || 'None' }}</p>
            </div>
          </div>

          <button class="close-details-btn" (click)="closeDetails()">
            Close
          </button>
        </div>
      </div>

      </article><p class="empty" *ngIf="filteredClaims().length===0">No claims found in this status.</p></div></div>
      
    </section>
  </main>
</div>
` })
export class AppComponent implements OnInit {
  role: 'claimant' | 'staff' = 'staff';
  assigningClaimId: number | null = null;
  officerName = '';
  informationClaimId: number | null = null;
  informationMessage = '';
  approvalClaimId: number | null = null;
  approvalAmount = '';
  confirmationClaimId: number | null = null;
  confirmationAction: 'reject' | 'settle' | null = null;
  selectedClaim: Claim | null = null;
  claims: Claim[] = []; myClaims: Claim[] = []; error = ''; success = ''; busy = false; trackEmail = ''; statusFilter = 'ALL'; infoInputs: Record<number, string> = {};
  summary: Summary = { totalClaims: 0, openClaims: 0, submitted: 0, underReview: 0, awaitingInformation: 0, approved: 0, outstandingEstimatedLiabilityByCurrency: {}, approvedLiabilityByCurrency: {} };
  form = { claimantName: '', claimantEmail: '', market: 'Malaysia', type: 'MOTOR' as 'MOTOR' | 'PROPERTY', incidentDate: '', estimatedLiability: 0, incidentDescription: '' };
  private base = 'http://localhost:8080/api';
  constructor(private http: HttpClient) { }
  ngOnInit() { this.refresh(); }
  refresh() { this.error = ''; this.http.get<Claim[]>(this.base + '/claims').subscribe({ next: cs => this.claims = cs, error: () => this.error = 'Unable to load claims. Is the backend running?' }); this.http.get<Summary>(this.base + '/dashboard/summary').subscribe({ next: s => this.summary = s, error: () => { } }); }
  submitClaim() { this.busy = true; this.error = ''; const payload = { ...this.form, currency: 'MYR', incidentDate: new Date(this.form.incidentDate).toISOString() }; this.http.post<Claim>(this.base + '/claims', payload).subscribe({ next: c => { this.success = 'Claim submitted successfully. Your claim number is #' + c.id; this.busy = false; this.trackEmail = this.form.claimantEmail; this.form = { claimantName: '', claimantEmail: '', market: 'Malaysia', type: 'MOTOR', incidentDate: '', estimatedLiability: 0, incidentDescription: '' }; this.refresh(); this.filterMyClaims(); }, error: e => { this.error = e?.error?.message || 'Unable to submit claim.'; this.busy = false; } }); }
  filterMyClaims() { this.myClaims = this.claims.filter(c => c.claimantEmail.toLowerCase() === this.trackEmail.trim().toLowerCase()); if (this.myClaims.length === 0 && this.trackEmail.trim()) this.http.get<Claim[]>(this.base + '/claims').subscribe(cs => this.myClaims = cs.filter(c => c.claimantEmail.toLowerCase() === this.trackEmail.trim().toLowerCase())); }
  respondInformation(c: Claim) { const information = this.infoInputs[c.id]?.trim(); if (information) this.patch(`/claims/${c.id}/additional-information`, { information }); }
  filteredClaims() { return this.statusFilter === 'ALL' ? this.claims : this.claims.filter(c => c.status === this.statusFilter); }
  pretty(s: string) { return s.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()); }

  objectKeys(value: Record<string, number>): string[] {
    return Object.keys(value);
  }
  assign(c: Claim) {
    this.assigningClaimId = c.id;
    this.officerName = '';
  }

  confirmAssign() {
    if (this.assigningClaimId === null || !this.officerName.trim()) {
      return;
    }

    const claimId = this.assigningClaimId;

    this.http.patch(this.base + `/claims/${claimId}/assign`, {
      officerName: this.officerName.trim()
    }).subscribe({
      next: () => {
        this.success = 'Claim assigned successfully.';
        this.assigningClaimId = null;
        this.officerName = '';
        this.refresh();
      },
      error: e => {
        this.error = e?.error?.message || 'Failed to assign claim.';
      }
    });
  }

  cancelAssign() {
    this.assigningClaimId = null;
    this.officerName = '';
  }
  review(c: Claim) { this.patch(`/claims/${c.id}/review`, {}); }
  askInfo(c: Claim) {
    this.informationClaimId = c.id;
    this.informationMessage = '';
  }

  confirmRequestInformation() {
    if (this.informationClaimId === null || !this.informationMessage.trim()) {
      return;
    }

    const claimId = this.informationClaimId;

    this.patch(`/claims/${claimId}/request-information`, {
      message: this.informationMessage.trim()
    });

    this.informationClaimId = null;
    this.informationMessage = '';
  }

  cancelRequestInformation() {
    this.informationClaimId = null;
    this.informationMessage = '';
  }

  approve(c: Claim) {
    this.approvalClaimId = c.id;
    this.approvalAmount = String(c.estimatedLiability);
  }

  confirmApprove() {
    const amountText = String(this.approvalAmount).trim();
    const amount = Number(amountText);

    if (
      this.approvalClaimId === null ||
      amountText === '' ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      return;
    }

    const claimId = this.approvalClaimId;

    this.patch(`/claims/${claimId}/approve`, {
      approvedAmount: amount
    });

    this.approvalClaimId = null;
    this.approvalAmount = '';
  }

  cancelApprove() {
    this.approvalClaimId = null;
    this.approvalAmount = '';
  }

  reject(c: Claim) {
    this.confirmationClaimId = c.id;
    this.confirmationAction = 'reject';
  }

  settle(c: Claim) {
    this.confirmationClaimId = c.id;
    this.confirmationAction = 'settle';
  }

  confirmClaimAction() {
    if (this.confirmationClaimId === null || this.confirmationAction === null) {
      return;
    }

    const claimId = this.confirmationClaimId;
    const action = this.confirmationAction;

    const path = action === 'reject'
      ? `/claims/${claimId}/reject`
      : `/claims/${claimId}/settle`;

    this.http.patch(this.base + path, {}).subscribe({
      next: () => {
        this.success = action === 'reject'
          ? 'Claim rejected successfully.'
          : 'Claim settled successfully.';

        this.confirmationClaimId = null;
        this.confirmationAction = null;
        this.refresh();
      },
      error: e => {
        this.error = e?.error?.message || 'Unable to update claim.';
      }
    });
  }

  cancelClaimAction() {
    this.confirmationClaimId = null;
    this.confirmationAction = null;
  }
  view(c: Claim) {
    this.selectedClaim = c;
  }

  closeDetails() {
    this.selectedClaim = null;
  }
  private patch(path: string, body: unknown) { this.error = ''; this.http.patch(this.base + path, body).subscribe({ next: () => { this.success = 'Claim updated.'; this.refresh(); }, error: e => this.error = e?.error?.message || 'Action failed.' }); }
}
