import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsAPI } from '../api/productsAPI';

// Query Keys
export const productKeys = {
  all: ['products'],
  lists: () => [...productKeys.all, 'list'],
  list: (filters) => [...productKeys.lists(), filters],
  details: () => [...productKeys.all, 'detail'],
  detail: (id) => [...productKeys.details(), id],
  categories: () => [...productKeys.all, 'categories'],
};

// Hook: Paginated Products
export const useProducts = (page = 1, limit = 10) =>
  useQuery({
    queryKey: productKeys.list({ page, limit }),
    queryFn: () => productsAPI.getProducts(page, limit),
    keepPreviousData: true,
    staleTime: 5 * 60 * 1000,
  });

// Hook: All Products (for search/filter)
export const useAllProducts = () =>
  useQuery({
    queryKey: productKeys.list('all'),
    queryFn: () => productsAPI.getAllProducts(),
    staleTime: 5 * 60 * 1000,
  });

// Hook: Single Product
export const useProduct = (id) =>
  useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productsAPI.getProduct(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });

// Hook: Categories
export const useCategories = () =>
  useQuery({
    queryKey: productKeys.categories(),
    queryFn: productsAPI.getCategories,
    staleTime: 10 * 60 * 1000,
  });

// Hook: Update Product
export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...updates }) => productsAPI.updateProduct(id, updates),

    // Optimistic update
    onMutate: async ({ id, ...updates }) => {
      await queryClient.cancelQueries(productKeys.lists());

      const prevProducts = queryClient.getQueryData(productKeys.lists());

      queryClient.setQueryData(productKeys.lists(), (old) =>
        old?.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );

      return { prevProducts };
    },

    onSuccess: (updatedProduct) => {
      // Update cache for the product detail view
      queryClient.setQueryData(productKeys.detail(updatedProduct.id), updatedProduct);
      queryClient.invalidateQueries(productKeys.lists());
    },

    onError: (err, _, context) => {
      if (context?.prevProducts) {
        queryClient.setQueryData(productKeys.lists(), context.prevProducts);
      }
      console.error('Failed to update product:', err);
    },
  });
};

// Hook: Delete Product
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => productsAPI.deleteProduct(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries(productKeys.lists());
      const prevProducts = queryClient.getQueryData(productKeys.lists());

      queryClient.setQueryData(productKeys.lists(), (old) =>
        old?.filter((p) => p.id !== id)
      );

      return { prevProducts };
    },

    onSuccess: (_, deletedId) => {
      queryClient.removeQueries(productKeys.detail(deletedId));
      queryClient.invalidateQueries(productKeys.lists());
    },

    onError: (err, _, context) => {
      if (context?.prevProducts) {
        queryClient.setQueryData(productKeys.lists(), context.prevProducts);
      }
      console.error('Failed to delete product:', err);
    },
  });
};
