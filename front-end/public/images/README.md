# Image Assets

This directory contains the default product images used throughout the application.

## Default Images

- **default-product.jpg** - Cherry image used as the default placeholder for products without images
- **chery.jpeg** - Cherry fruit image
- **apple.jpeg** - Apple fruit image  
- **dragon.jpeg** - Dragon fruit image
- **jackfruit.jpeg** - Jackfruit image
- **kivi.jpeg** - Kiwi fruit image
- **pineple.jpeg** - Pineapple fruit image

## Usage

The `default-product.jpg` (cherry image) is automatically used as a fallback when:
- Product images are missing
- Product images are null or undefined
- Product images fail to load

All images are served as static assets from the `/images/` path.

## Image Utility Functions

The application uses utility functions in `src/utils/imageUtils.ts` to handle image URLs:
- `getProductImageUrl()` - For product images
- `getCartItemImageUrl()` - For cart item images
- `getOrderItemImageUrl()` - For order item images
- `getRandomFruitImage()` - For random fruit images (demo purposes)
- `isValidImageUrl()` - To validate image URLs
