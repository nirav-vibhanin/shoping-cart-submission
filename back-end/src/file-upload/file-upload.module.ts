import { Module } from '@nestjs/common';
import { FileUploadService } from '../common/services/file-upload.service';

@Module({
  providers: [FileUploadService],
  exports: [FileUploadService],
})
export class FileUploadModule {}
