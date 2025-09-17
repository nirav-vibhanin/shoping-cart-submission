# File Uploads

This document explains how file uploads work in the application.

## File Storage

- Files are stored in the `public/uploads/` directory
- Product images are stored in `public/uploads/products/`
- User avatars are stored in `public/uploads/avatars/`

## API Endpoints

### Upload Product Image

**POST** `/api/products`

```http
POST /api/products
Content-Type: multipart/form-data
Authorization: Bearer <token>

{
  "name": "Product Name",
  "price": 99.99,
  "description": "Product description",
  "image": <binary-file>
}
```

### Update Product with Image

**PUT** `/api/products/:id`

```http
PUT /api/products/123
Content-Type: multipart/form-data
Authorization: Bearer <token>

{
  "name": "Updated Product Name",
  "price": 129.99,
  "description": "Updated description",
  "image": <binary-file>  // Optional
}
```

### Delete Product (Automatically deletes associated image)

**DELETE** `/api/products/:id`

## File Validation

- Only image files are allowed (JPEG, JPG, PNG, GIF)
- Maximum file size: 5MB
- File names are automatically generated using UUID

## Security

- Only authenticated users with ADMIN role can upload/update/delete files
- File uploads are validated for type and size
- Old files are automatically deleted when updated/deleted

## Accessing Uploaded Files

Uploaded files are served statically from the `/uploads/` path. For example:

```
/uploads/products/filename.jpg
```

## Development

1. Create the uploads directory:
   ```bash
   mkdir -p public/uploads/products public/uploads/avatars
   ```

2. Make sure the server has write permissions to the uploads directory.

3. The `.gitignore` file excludes uploaded files from version control.
