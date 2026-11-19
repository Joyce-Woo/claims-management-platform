import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Claim {
  id: number; claimantName: string; claimantEmail: string; market: string; type: 'MOTOR'|'PROPERTY';
  incidentDescription: string; incidentDate: string; estimatedLiability: number; approvedAmount?: number;
  assignedOfficer?: string; status: string; informationRequest?: string; additionalInformation?: string;
}
interface Summary { totalClaims: number; openClaims: number; submitted: number; underReview: number; awaitingInformation: number; approved: number; outstandingEstimatedLiability: number; approvedLiability: number; }

@Component({ selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule], template: `
<div class="shell">
  <header class="topbar"><div class="brand"><div class="mark">C</div><div><b>Claims Portal</b><small>APAC Claims Management</small></div></div>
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
      <div class="panel"><h2>Track my claims</h2><label>Email used to submit<input [(ngModel)]="trackEmail" placeholder="Your email address"></label><button class="secondary" (click)="filterMyClaims()">Find claims</button><div class="claim-list"><article class="claim-row" *ngFor="let c of myClaims"><div><b>Claim #{{c.id}}</b><span class="pill" [class]="'pill '+c.status">{{pretty(c.status)}}</span><p>{{c.type}} · {{c.market}}</p><p *ngIf="c.informationRequest"><b>Requested:</b> {{c.informationRequest}}</p><div class="reply" *ngIf="c.status==='INFORMATION_REQUESTED"><textarea [(ngModel)]="infoInputs[c.id]" placeholder="Provide requested information"></textarea><button class="secondary" (click)="respondInformation(c)"><small>Submit information</small></button></div></div><strong>{{c.estimatedLiability|currency:'MYR':'symbol':'1.0-0'}}</strong></article><p class="empty" *ngIf="myClaims.length===0">Enter your email to see your claims.</p></div></div>
    </section>
    <section *ngIf="role==='staff'">
      <div class="stats"><div class="stat"><small>Total claims</small><b>{{summary.totalClaims}}</b></div><div class="stat"><small>Open claims</small><b>{{summary.openClaims}}</b></div><div class="stat"><small>Under review</small><b>{{summary.underReview}}</b></div><div class="stat"><small>Waiting for info</small><b>{{summary.awaitingInformation}}</b></div><div class="stat exposure"><small>Outstanding estimate</small><b>{{summary.outstandingEstimatedLiability|currency:'MYR':'symbol':'1.0-0'}}</b></div></div>
      <div class="panel"><div class="table-head"><h2>Claims queue</h2><select [(ngModel)]="statusFilter"><option value="ALL">All statuses</option><option>SUBMITTED</option><option>ASSIGNED</option><option>UNDER_REVIEW</option><option>INFORMATION_REQUESTED</option><option>APPROVED</option><option>REJECTED</option><option>SETTLED</option></select></div>
      <div class="claim-list"><article class="claim-row staff-row" *ngFor="let c of filteredClaims()"><div class="claim-main"><div class="claim-title"><b>Claim #{{c.id}} · {{c.claimantName}}</b><span class="pill" [class]="'pill '+c.status">{{pretty(c.status)}}</span></div><p>{{c.type}} · {{c.market}} · {{c.claimantEmail}}</p><p>{{c.incidentDescription}}</p><small>Officer: {{c.assignedOfficer||'Unassigned'}} · Estimated: {{c.estimatedLiability|currency:'MYR':'symbol':'1.0-0'}}</small></div><div class="actions">
      <button *ngIf="c.status==='SUBMITTED'" (click)="assign(c)"><small>Assign</small></button><button *ngIf="c.status==='ASSIGNED'" (click)="review(c)"><small>Start review</small></button><button *ngIf="c.status==='UNDER_REVIEW'" (click)="askInfo(c)"><small>Request info</small></button><button *ngIf="c.status==='UNDER_REVIEW'" (click)="approve(c)"><small>Approve</small></button><button *ngIf="c.status==='UNDER_REVIEW'" class="danger" (click)="reject(c)"><small>Reject</small></button><button *ngIf="c.status==='APPROVED'" (click)="settle(c)"><small>Settle</small></button><button (click)="view(c)"><small>Details</small></button>
      </div></article><p class="empty" *ngIf="filteredClaims().length===0">No claims found in this status.</p></div></div>
    </section>
  </main>
</div>
` })
export class AppComponent implements OnInit {
  role: 'claimant'|'staff' = 'staff';
  claims: Claim[] = []; myClaims: Claim[] = []; error=''; success=''; busy=false; trackEmail=''; statusFilter='ALL'; infoInputs: Record<number,string> = {};
  summary: Summary = {totalClaims:0,openClaims:0,submitted:0,underReview:0,awaitingInformation:0,approved:0,outstandingEstimatedLiability:0,approvedLiability:0};
  form = {claimantName:'', claimantEmail:'', market:'Malaysia', type:'MOTOR' as 'MOTOR'|'PROPERTY', incidentDate:'', estimatedLiability:0, incidentDescription:''};
  private base = 'http://localhost:8080/api';
  constructor(private http: HttpClient) {}
  ngOnInit() { this.refresh(); }
  refresh() { this.error=''; this.http.get<Claim[]>(this.base+'/claims').subscribe({next:cs=>this.claims=cs, error:()=>this.error='Unable to load claims. Is the backend running?'}); this.http.get<Summary>(this.base+'/dashboard/summary').subscribe({next:s=>this.summary=s, error:()=>{}}); }
  submitClaim() { this.busy=true; this.error=''; const payload={...this.form, incidentDate:new Date(this.form.incidentDate).toISOString()}; this.http.post<Claim>(this.base+'/claims',payload).subscribe({next:c=>{this.success='Claim submitted successfully. Your claim number is #'+c.id;this.busy=false;this.trackEmail=this.form.claimantEmail;this.form={claimantName:'',claimantEmail:'',market:'Malaysia',type:'MOTOR',incidentDate:'',estimatedLiability:0,incidentDescription:''};this.refresh();this.filterMyClaims();},error:e=>{this.error=e?.error?.message||'Unable to submit claim.';this.busy=false;}}); }
  filterMyClaims() { this.myClaims=this.claims.filter(c=>c.claimantEmail.toLowerCase()===this.trackEmail.trim().toLowerCase()); if(this.myClaims.length===0 && this.trackEmail.trim()) this.http.get<Claim[]>(this.base+'/claims').subscribe(cs=>this.myClaims=cs.filter(c=>c.claimantEmail.toLowerCase()===this.trackEmail.trim().toLowerCase())); }
  respondInformation(c:Claim) { const information=this.infoInputs[c.id]?.trim(); if(information) this.patch(`/claims/${c.id}/additional-information`,{information}); }
  filteredClaims() { return this.statusFilter==='ALL'?this.claims:this.claims.filter(c=>c.status===this.statusFilter); }
  pretty(s:string) { return s.replaceAll('_',' ').toLowerCase().replace(/\b\w/g, l=>l.toUpperCase()); }
  assign(c:Claim) { const officer=prompt('Officer name to assign this claim:'); if(officer) this.patch(`/claims/${c.id}/assign`,{officerName:officer}); }
  review(c:Claim) { this.patch(`/claims/${c.id}/review`,{}); }
  askInfo(c:Claim) { const message=prompt('What additional information is needed?'); if(message) this.patch(`/claims/${c.id}/request-information`,{message}); }
  approve(c:Claim) { const amount=prompt('Approved amount (MYR):',String(c.estimatedLiability)); if(amount!==null && amount.trim()!=='' && !Number.isNaN(Number(amount))) this.patch(`/claims/${c.id}/approve`,{approvedAmount:Number(amount)}); }
  reject(c:Claim) { if(confirm('Reject claim #'+c.id+'?')) this.patch(`/claims/${c.id}/reject`,{}); }
  settle(c:Claim) { if(confirm('Mark claim #'+c.id+' as settled?')) this.patch(`/claims/${c.id}/settle`,{}); }
  view(c:Claim) { alert(`Claim #${c.id}\nStatus: ${c.status}\nClaimant: ${c.claimantName}\nAssigned: ${c.assignedOfficer||'Unassigned'}\nEstimated: MYR ${c.estimatedLiability}\nApproved: ${c.approvedAmount??'Not approved'}\nInformation requested: ${c.informationRequest||'None'}\nAdditional information: ${c.additionalInformation||'None'}`); }
  private patch(path:string,body:unknown) { this.error=''; this.http.patch(this.base+path,body).subscribe({next:()=>{this.success='Claim updated.';this.refresh();},error:e=>this.error=e?.error?.message||'Action failed.'}); }
}
