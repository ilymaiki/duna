import { Pipe, type PipeTransform } from '@angular/core';
import { categoryColorVar } from '../../data/values/color';
import type { CategoryColor } from '../../data/models';

@Pipe({ name: 'categoryColor' })
export class CategoryColorPipe implements PipeTransform {
  transform(color: CategoryColor): string {
    return categoryColorVar(color);
  }
}
