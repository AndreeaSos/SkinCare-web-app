import api from "./api";

const ProductService = {
  getProductById: (id) => {
    return api.get(`/products/${id}`);
  },
  getProductsByUser: (userId) => {
    return api.get(`/products/user/${userId}`);
  },
  createProduct: (productData) => {
    return api.post("/products", productData);
  },
  updateProduct: (id, productData) => {
    return api.put(`/products/${id}`, productData);
  },
  deleteProduct: (id) => {
    return api.delete(`/products/${id}`);
  },
  getProductCategories: () => {
    return api.get("/categories");
  }
};

export default ProductService;