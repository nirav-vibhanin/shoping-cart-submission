
export const DEFAULT_PRODUCT_IMAGE = '/images/default-product.jpg';


export const getProductImageUrl = (image: string | null | undefined, baseUrl: string = 'http://localhost:3000'): string => {
  if (!image || image.trim() === '') {
    return DEFAULT_PRODUCT_IMAGE;
  }

  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }

  if (image.startsWith('/')) {
    return `${baseUrl}${image}`;
  }

  return `${baseUrl}/${image}`;
};

export const getCartItemImageUrl = (image: string | null | undefined): string => {
  return getProductImageUrl(image);
};

export const getOrderItemImageUrl = (image: string | null | undefined): string => {
  return getProductImageUrl(image);
};


export const getRandomFruitImage = (): string => {
  const fruitImages = [
    '/images/apple.jpeg',
    '/images/chery.jpeg',
    '/images/dragon.jpeg',
    '/images/jackfruit.jpeg',
    '/images/kivi.jpeg',
    '/images/pineple.jpeg'
  ];
  const randomIndex = Math.floor(Math.random() * fruitImages.length);
  return fruitImages[randomIndex];
};

export const isValidImageUrl = (image: string | null | undefined): boolean => {
  return !!(image && image.trim() !== '');
};
