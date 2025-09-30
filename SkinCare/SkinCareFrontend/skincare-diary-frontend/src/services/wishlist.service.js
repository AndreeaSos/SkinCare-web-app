import api from "./api";

const WishlistService = {
  getItemsByUser: (userId) => {
    return api.get(`/wishlist/user/${userId}`);
  },

  createItem: (itemData) => {
    return api.post("/wishlist", itemData);
  },

  updateItem: (id, itemData) => {
    return api.put(`/wishlist/${id}`, itemData);
  },

  deleteItem: (id) => {
    return api.delete(`/wishlist/${id}`);
  }
};

export default WishlistService;