import { Pipe, PipeTransform } from '@angular/core';

export const precio = (n: number) => '$' + Number(n).toLocaleString('es-AR');

/** 1500 → "$1.500" */
@Pipe({ name: 'precio' })
export class PrecioPipe implements PipeTransform {
  transform(n: number): string {
    return precio(n);
  }
}
