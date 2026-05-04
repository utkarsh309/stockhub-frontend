import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Router } from "@angular/router";
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from "@angular/forms";
import { PurchaseService } from "../../../services/purchase.service";
import { SupplierService } from "../../../services/supplier.service";
import { WarehouseService } from "../../../services/warehouse.service";
import { ProductService } from "../../../services/product.service";
import { Supplier } from "../../../models/supplier.model";
import { AuthService } from "../../../core/services/auth.service";
import { Warehouse } from "../../../models/warehouse.model";
import { Product } from "../../../models/product.model";
import { LineItem } from "../../../models/purchase-order.model";

@Component({
  selector: "app-po-form",
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: "./po-form.component.html",
  styleUrls: ["./po-form.component.css"],
})
export class PoFormComponent implements OnInit {
  form!: FormGroup;
  lineItemForm!: FormGroup;
  lineItems: LineItem[] = [];
  suppliers: Supplier[] = [];
  warehouses: Warehouse[] = [];
  products: Product[] = [];
  saving = false;
  errorMsg = "";
  successMsg = "";

  get totalAmount(): number {
    return this.lineItems.reduce((sum, i) => sum + i.quantity * i.unitCost, 0);
  }
  get totalUnits(): number {
    return this.lineItems.reduce((sum, i) => sum + i.quantity, 0);
  }

  // Returns product name+SKU for display in line items table
  getProductLabel(productId: number): string {
    const p = this.products.find(x => x.productId === productId);
    return p ? `${p.name} (${p.sku})` : `Product #${productId}`;
  }

  constructor(
    private fb: FormBuilder,
    private purchaseSvc: PurchaseService,
    private supplierSvc: SupplierService,
    private warehouseSvc: WarehouseService,
    private productSvc: ProductService,
    private router: Router,
    private auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      supplierId: ["", Validators.required],
      warehouseId: ["", Validators.required],
      expectedDate: [""],
      notes: [""],
    });

    this.lineItemForm = this.fb.group({
      productId: [null, [Validators.required, Validators.min(1)]],
      quantity: [null, [Validators.required, Validators.min(1)]],
      unitCost: [null, [Validators.required, Validators.min(0)]],
    });

    this.supplierSvc.getAll().subscribe({
      next: (d) => (this.suppliers = d.filter((s) => s.isActive)),
      error: () => {},
    });
    this.warehouseSvc.getAll().subscribe({
      next: (d) => (this.warehouses = d.filter((w) => w.isActive)),
      error: () => {},
    });
    // Load active products for dropdown
    this.productSvc.getAll().subscribe({
      next: (d) => (this.products = d.filter((p) => p.isActive)),
      error: () => {},
    });
  }

  get f() {
    return this.form.controls;
  }

  // When product selected from dropdown, auto-fill unit cost from costPrice
  onProductSelect(event: Event): void {
    const productId = +(event.target as HTMLSelectElement).value;
    const product = this.products.find(p => p.productId === productId);
    if (product) {
      this.lineItemForm.patchValue({
        productId: product.productId,
        unitCost: product.costPrice
      });
    }
  }

  addLineItem(): void {
    if (this.lineItemForm.invalid) return;
    const val = this.lineItemForm.value;
    this.lineItems.push({
      productId: val.productId,
      quantity: val.quantity,
      unitCost: val.unitCost,
    });
    this.lineItemForm.reset();
  }

  removeItem(i: number): void {
    this.lineItems.splice(i, 1);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.lineItems.length === 0) {
      this.errorMsg = "Add at least one line item.";
      return;
    }
    this.saving = true;
    this.errorMsg = "";
    const payload = {
      ...this.form.value,
      supplierId: +this.form.value.supplierId,
      warehouseId: +this.form.value.warehouseId,
      createdBy: this.auth.getUserId(),
      expectedDate: this.form.value.expectedDate
        ? this.form.value.expectedDate + "T00:00:00"
        : null,
      totalAmount: this.totalAmount,
      lineItems: this.lineItems,  // still sends { productId, quantity, unitCost } — backend unchanged
    };

    this.purchaseSvc.create(payload).subscribe({
      next: () => {
        this.saving = false;
        this.successMsg = "Purchase Order created successfully!";
        setTimeout(() => this.router.navigate(["/purchase-orders"]), 1200);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg =
          err.error?.message || "Failed to create Purchase Order.";
      },
    });
  }
}