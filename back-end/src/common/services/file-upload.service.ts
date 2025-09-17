import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync, writeFileSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { v4 as uuid } from 'uuid';
import { promisify } from 'util';
import { writeFile, unlink } from 'fs/promises';

export enum FileType {
  PRODUCT_IMAGE = 'products',
  USER_AVATAR = 'avatars',
}

@Injectable()
export class FileUploadService {
  private readonly logger = new Logger(FileUploadService.name);
  private readonly uploadPath = join(process.cwd(), 'public', 'uploads');
  private readonly allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
  ];
  private readonly maxFileSize = 5 * 1024 * 1024; // 5MB

  constructor() {
    // Ensure upload directories exist
    Object.values(FileType).forEach((type) => {
      const dir = this.getTypeDirectory(type);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    });
  }

  private getTypeDirectory(type: FileType): string {
    return join(this.uploadPath, type);
  }

  async saveFile(file: Express.Multer.File, type: FileType): Promise<string> {
    this.validateFile(file);
    
    const filename = this.generateUniqueFilename(file.originalname);
    const filePath = this.getFilePath(filename, type);
    
    try {
      await writeFile(filePath, file.buffer);
      return filename;
    } catch (error) {
      this.logger.error(`Error saving file: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to save file');
    }
  }

  async deleteFile(url: string, type: FileType): Promise<void> {
    try {
      const filename = this.getFilenameFromUrl(url);
      if (!filename) return;
      
      const filePath = this.getFilePath(filename, type);
      if (existsSync(filePath)) {
        await unlink(filePath);
      }
    } catch (error) {
      this.logger.error(`Error deleting file: ${error.message}`, error.stack);
      // Don't throw error if file deletion fails
    }
  }

  private getFilenameFromUrl(url: string): string | null {
    if (!url) return null;
    const parts = url.split('/');
    return parts[parts.length - 1];
  }

  private getFilePath(filename: string, type: FileType): string {
    return join(this.getTypeDirectory(type), filename);
  }

  private generateUniqueFilename(originalname: string): string {
    const ext = originalname.split('.').pop();
    return `${uuid()}.${ext}`;
  }

  private validateFile(file: Express.Multer.File): void {
    if (!file?.buffer) {
      throw new BadRequestException('No file provided');
    }

    if (!this.allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${this.allowedTypes.join(', ')}`,
      );
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException(`File too large. Maximum size is ${this.maxFileSize / 1024 / 1024}MB`);
    }
  }

  getPublicUrl(filename: string, type: FileType): string {
    return `/uploads/${type}/${filename}`;
  }
}
