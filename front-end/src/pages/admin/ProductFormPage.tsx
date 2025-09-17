import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-hot-toast';
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  useGetProductQuery,
} from '@/features/products/productsApi';

interface ProductFormValues {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  discount: number;
  image?: File | null | undefined;
}

const productSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  description: Yup.string().required('Description is required'),
  price: Yup.number()
    .required('Price is required')
    .positive('Price must be positive'),
  category: Yup.string().required('Category is required'),
  stock: Yup.number()
    .required('Stock is required')
    .integer('Stock must be an integer')
    .min(0, 'Stock cannot be negative'),
  discount: Yup.number()
    .min(0, 'Discount cannot be negative')
    .max(100, 'Discount cannot be more than 100%')
    .optional(),
  image: Yup.mixed()
    .test('fileSize', 'File size is too large (max 50MB)', (value) => {
      if (value === undefined || value === null || typeof value === 'string' || !(value instanceof File)) return true;
      return value.size <= 50 * 1024 * 1024;
    })
    .test('fileType', 'Unsupported file type (JPEG, PNG, WebP, GIF only)', (value) => {
      if (value === undefined || value === null || typeof value === 'string' || !(value instanceof File)) return true;
      if (value === undefined || value === null || typeof value === 'string' || !(value instanceof File)) return true;
      return ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(value.type);
    })
    .optional(),
});

const ProductFormPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const { data: productResponse, isLoading: loadingProduct } = useGetProductQuery(id || '', { skip: !isEditMode });

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    if (isEditMode && productResponse?.image) {
      const imageUrl = productResponse.image.startsWith('http') 
        ? productResponse.image 
        : `http://localhost:3000${productResponse.image}`;
      setPreviewImage(imageUrl);
    } else if (!isEditMode) {
      setPreviewImage(null);
    }
  }, [isEditMode, productResponse]);

  const initialValues: ProductFormValues = {
    name: '',
    description: '',
    price: 0,
    category: '',
    stock: 0,
    discount: 0,
    image: undefined,
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setFieldValue('image', file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (
    values: ProductFormValues,
    { setSubmitting }: FormikHelpers<ProductFormValues>
  ) => {
    try {
      setSubmitting(true);
      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key === 'image' && value instanceof File) {
            formData.append(key, value);
          } else if (key === 'image' && (typeof value === 'string' || value === undefined)) {
          } else {
            formData.append(key, String(value));
          }
        }
      });

      if (isEditMode && id) {
        await updateProduct({ id, data: formData }).unwrap();
        toast.success('Product updated successfully');
        navigate('/admin/products');
      } else {
        await createProduct(formData).unwrap();
        toast.success('Product created successfully');
        navigate('/admin/products');
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const getInitialValues = (): ProductFormValues => {
    if (isEditMode && productResponse) {
      const product = productResponse;
      
      return {
        name: product.name || '',
        description: product.description || '',
        price: typeof product.price === 'string' ? parseFloat(product.price) : (product.price || 0),
        category: product.category || '',
        stock: product.stock || 0,
        discount: typeof product.discount === 'string' ? parseFloat(product.discount) : (product.discount || 0),
        image: undefined,
      };
    }
    return { ...initialValues };
  };

  if (isEditMode && loadingProduct) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-gray-600">Loading product data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            {isEditMode ? 'Edit Product' : 'Create New Product'}
          </h1>
          <button
            onClick={() => navigate('/admin/products')}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
          >
            Back to Products
          </button>
        </div>

        <Formik
          initialValues={getInitialValues()}
          validationSchema={productSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, setFieldValue, errors, touched }) => (
            <Form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
                <div className="flex items-start space-x-4">
                  <label className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-gray-400 transition-colors">
                    {previewImage ? (
                      <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center">
                        <svg className="mx-auto h-8 w-8 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p className="mt-1 text-xs text-gray-500">No image</p>
                      </div>
                    )}
                    <input
                      type="file"
                      className="sr-only"
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, setFieldValue)}
                    />
                  </label>
                  <div className="flex-1">
                    <label className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      {previewImage ? 'Change Image' : 'Upload Image'}
                      <input
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={(e) => handleImageChange(e, setFieldValue)}
                      />
                    </label>
                  </div>
                </div>
                {errors.image && touched.image && (
                  <p className="mt-2 text-sm text-red-600">{errors.image}</p>
                )}
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Product Name
                </label>
                <Field
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter product name"
                  className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.name && touched.name 
                      ? 'border-red-300 bg-red-50 text-red-900 placeholder-red-300' 
                      : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
                  }`}
                />
                <ErrorMessage name="name" component="p" className="mt-1 text-sm text-red-600" />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <Field
                  as="textarea"
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Enter product description"
                  className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none ${
                    errors.description && touched.description 
                      ? 'border-red-300 bg-red-50 text-red-900 placeholder-red-300' 
                      : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
                  }`}
                />
                <ErrorMessage name="description" component="p" className="mt-1 text-sm text-red-600" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                    Price ($)
                  </label>
                  <Field
                    type="number"
                    id="price"
                    name="price"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.price && touched.price 
                        ? 'border-red-300 bg-red-50 text-red-900 placeholder-red-300' 
                        : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
                    }`}
                  />
                  <ErrorMessage name="price" component="p" className="mt-1 text-sm text-red-600" />
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <Field
                    as="select"
                    id="category"
                    name="category"
                    className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.category && touched.category 
                        ? 'border-red-300 bg-red-50 text-red-900' 
                        : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
                    }`}
                  >
                    <option value="">Select a category</option>
                    <option value="electronics">Electronics</option>
                    <option value="clothing">Clothing</option>
                    <option value="home">Home & Living</option>
                    <option value="beauty">Beauty</option>
                    <option value="books">Books</option>
                    <option value="sports">Sports & Outdoors</option>
                  </Field>
                  <ErrorMessage name="category" component="p" className="mt-1 text-sm text-red-600" />
                </div>

                <div>
                  <label htmlFor="stock" className="block text-sm font-medium text-gray-700">
                    Stock
                  </label>
                  <Field
                    type="number"
                    id="stock"
                    name="stock"
                    min="0"
                    placeholder="0"
                    className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.stock && touched.stock 
                        ? 'border-red-300 bg-red-50 text-red-900 placeholder-red-300' 
                        : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
                    }`}
                  />
                  <ErrorMessage name="stock" component="p" className="mt-1 text-sm text-red-600" />
                </div>

                <div>
                  <label htmlFor="discount" className="block text-sm font-medium text-gray-700">
                    Discount (%)
                  </label>
                  <Field
                    type="number"
                    id="discount"
                    name="discount"
                    min="0"
                    max="100"
                    placeholder="0"
                    className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm placeholder-gray-400 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.discount && touched.discount 
                        ? 'border-red-300 bg-red-50 text-red-900 placeholder-red-300' 
                        : 'border-gray-300 bg-white text-gray-900 hover:border-gray-400'
                    }`}
                  />
                  <ErrorMessage name="discount" component="p" className="mt-1 text-sm text-red-600" />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={() => navigate('/admin/products')}
                  className="px-6 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || creating || updating}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isEditMode
                    ? updating
                      ? 'Updating...'
                      : 'Update Product'
                    : creating
                    ? 'Creating...'
                    : 'Create Product'}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ProductFormPage;
