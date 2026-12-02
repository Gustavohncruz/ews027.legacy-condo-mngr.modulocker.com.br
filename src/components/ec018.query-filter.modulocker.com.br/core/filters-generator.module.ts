import { Module } from '@nestjs/common';
import { FilterGenerator } from './filter-generator';

@Module({
  providers: [
    FilterGenerator
  ],
  exports: [
    FilterGenerator
  ],
})
export class FilterGeneratorModule {}