import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ProductFormValues } from '../../types/product';
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  useGetProductQuery,
} from '../../features/products/productsApi';

const categories = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Kitchen',
  'Beauty & Personal Care',
  'Sports & Outdoors',
  'Toys & Games',
  'Health & Household',
  'Automotive',
  'Other',
];

const productSchema = Yup.object().shape({
  name: Yup.string().required('Product name is required'),
  description: Yup.string().required('Description is required'),
  price: Yup.number()
    .required('Price is required')
    .positive('Price must be positive')
    .typeError('Price must be a number'),
  category: Yup.string().required('Category is required'),
  stock: Yup.number()
    .required('Stock is required')
    .integer('Stock must be an integer')
    .min(0, 'Stock cannot be negative')
    .typeError('Stock must be a number'),
  discount: Yup.number()
    .min(0, 'Discount cannot be negative')
    .max(100, 'Discount cannot be more than 100%')
    .typeError('Discount must be a number'),
  image: Yup.mixed().test('fileSize', 'File size is too large (max 50MB)', (value: any) =>
    value ? value.size <= 50 * 1024 * 1024 : true
  ).test('fileType', 'Unsupported file type', (value: any) =>
    value ? ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(value.type) : true
  ),
});

interface ProductFormProps {
  isEdit?: boolean;
  onSuccess?: () => void;
}

const FormField: React.FC<{
  label: string;
  name: string;
  type?: string;
  as?: 'textarea' | 'select';
  children?: React.ReactNode;
  min?: number;
  max?: number;
  step?: number;
}> = ({ label, name, type = 'text', as, children, min, max, step }) => (
  <div>
    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <Field
      as={as}
      type={type}
      name={name}
      id={name}
      min={min}
      max={max}
      step={step}
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
    >
      {children}
    </Field>
    <ErrorMessage name={name} component="div" className="mt-1 text-sm text-red-600" />
  </div>
);

const ProductForm: React.FC<ProductFormProps> = ({ isEdit = false, onSuccess }) => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const { data: productData, isLoading: isLoadingProduct } = useGetProductQuery(id || '', {
    skip: !isEdit || !id,
  });

  const product = productData;

  const initialValues: ProductFormValues = {
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    category: product?.category || '',
    stock: product?.stock || 0,
    discount: product?.discount || 0,
    image: null,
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
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'image' && value instanceof File) {
            formData.append(key, value);
          } else {
            formData.append(key, String(value));
          }
        }
      });

      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      if (isEdit && id) {
        await updateProduct({ id, data: formData }).unwrap();
        toast.success('Product updated successfully');
      } else {
        await createProduct(formData).unwrap();
        toast.success('Product created successfully');
        navigate('/admin/products');
      }

      onSuccess?.();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  if (isEdit && isLoadingProduct) {
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {isEdit ? 'Edit Product' : 'Create New Product'}
          </h2>
          <button
            type="button"
            onClick={() => onSuccess?.() || navigate('/admin/products')}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>

        <Formik
          initialValues={initialValues}
          validationSchema={productSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ setFieldValue, isSubmitting, values }) => (
            <Form className="space-y-6">
              <FormField label="Product Name *" name="name" />
              <FormField label="Category *" name="category" as="select">
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </FormField>
              <FormField label="Description" name="description" as="textarea" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Price ($)" name="price" type="number" min={0} step={0.01} />
                <FormField label="Stock" name="stock" type="number" min={0} />
              </div>
              <FormField label="Discount (%)" name="discount" type="number" min={0} max={100} />

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Image {!isEdit && <span className="text-red-500">*</span>}
                </label>
                <div className="mt-1 flex items-center">
                  <label className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
                    Choose File
                    <input
                      type="file"
                      className="sr-only"
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, setFieldValue)}
                    />
                  </label>
                  <p className="ml-2 text-sm text-gray-500">
                    {values.image?.name || 'No file chosen'}
                  </p>
                </div>
                {(previewImage || product?.image) && (
                  <div className="mt-2">
                    <img
                      src={previewImage || product?.image}
                      alt="Preview"
                      className="h-32 w-32 object-cover rounded-md"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 px-4 rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : 'Save Product'}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ProductForm;
