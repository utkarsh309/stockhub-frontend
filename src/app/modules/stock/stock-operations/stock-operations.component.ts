import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { StockService } from '../../../services/stock.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-stock-operations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './stock-operations.component.html',
  styleUrls: ['./stock-operations.component.css']
})
export class StockOperationsComponent {
  addForm: FormGroup;
  deductForm: FormGroup;
  transferForm: FormGroup;
  writeOffForm: FormGroup;

  savingAdd = false; addMsg = ''; addErr = '';
  savingDeduct = false; deductMsg = ''; deductErr = '';
  savingTransfer = false; transferMsg = ''; transferErr = '';
  savingWriteOff = false; writeOffMsg = ''; writeOffErr = '';

  private opFields = ['warehouseId', 'productId', 'quantity', 'notes'];

  constructor(private fb: FormBuilder, private stockSvc: StockService, private auth: AuthService) {
    const baseGroup = () => this.fb.group({
      warehouseId: [null, [Validators.required, Validators.min(1)]],
      productId: [null, [Validators.required, Validators.min(1)]],
      quantity: [null, [Validators.required, Validators.min(1)]],
      notes: ['']
    });
    this.addForm = baseGroup();
    this.deductForm = baseGroup();
    this.writeOffForm = baseGroup();
    this.transferForm = this.fb.group({
      sourceWarehouseId: [null, [Validators.required, Validators.min(1)]],
      destinationWarehouseId: [null, [Validators.required, Validators.min(1)]],
      productId: [null, [Validators.required, Validators.min(1)]],
      quantity: [null, [Validators.required, Validators.min(1)]],
      notes: ['']
    });
  }

  addStock(): void {
    if (this.addForm.invalid) return;
    this.savingAdd = true; this.addErr = ''; this.addMsg = '';
    const payload = { ...this.addForm.value, performedBy: this.auth.getUserId() };
    this.stockSvc.addStock(payload).subscribe({
      next: () => { this.savingAdd = false; this.addMsg = 'Stock added successfully!'; this.addForm.reset(); },
      error: (e) => { this.savingAdd = false; this.addErr = e.error?.message || 'Operation failed.'; }
    });
  }

  deductStock(): void {
    if (this.deductForm.invalid) return;
    this.savingDeduct = true; this.deductErr = ''; this.deductMsg = '';
    const payload = { ...this.deductForm.value, performedBy: this.auth.getUserId() };
    this.stockSvc.deductStock(payload).subscribe({
      next: () => { this.savingDeduct = false; this.deductMsg = 'Stock deducted successfully!'; this.deductForm.reset(); },
      error: (e) => { this.savingDeduct = false; this.deductErr = e.error?.message || 'Operation failed.'; }
    });
  }

  transferStock(): void {
    if (this.transferForm.invalid) return;
    this.savingTransfer = true; this.transferErr = ''; this.transferMsg = '';
    const payload = { ...this.transferForm.value, performedBy: this.auth.getUserId() };
    this.stockSvc.transferStock(payload).subscribe({
      next: () => { this.savingTransfer = false; this.transferMsg = 'Stock transferred successfully!'; this.transferForm.reset(); },
      error: (e) => { this.savingTransfer = false; this.transferErr = e.error?.message || 'Operation failed.'; }
    });
  }

  writeOff(): void {
    if (this.writeOffForm.invalid) return;
    this.savingWriteOff = true; this.writeOffErr = ''; this.writeOffMsg = '';
    const payload = { ...this.writeOffForm.value, performedBy: this.auth.getUserId() };
    this.stockSvc.writeOff(payload).subscribe({
      next: () => { this.savingWriteOff = false; this.writeOffMsg = 'Write-off recorded!'; this.writeOffForm.reset(); },
      error: (e) => { this.savingWriteOff = false; this.writeOffErr = e.error?.message || 'Operation failed.'; }
    });
  }
}