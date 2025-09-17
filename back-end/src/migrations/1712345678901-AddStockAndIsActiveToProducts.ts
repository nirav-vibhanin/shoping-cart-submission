import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddStockAndIsActiveToProducts1712345678901 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'products',
      new TableColumn({
        name: 'stock',
        type: 'integer',
        default: 0,
        unsigned: true,
      }),
    );

    await queryRunner.addColumn(
      'products',
      new TableColumn({
        name: 'isActive',
        type: 'boolean',
        default: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('products', 'isActive');
    await queryRunner.dropColumn('products', 'stock');
  }
}
