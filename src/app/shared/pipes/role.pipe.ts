import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'rolePipe', standalone: true })
export class RolePipe implements PipeTransform {
  transform(role: string): string {
    const map: Record<string, string> = {
      ADMIN: 'Administrator',
      MANAGER: 'Inventory Manager',
      OFFICER: 'Purchase Officer',
      STAFF: 'Warehouse Staff'
    };
    return map[role] || role;
  }
}
