import { apiRequest } from './api';

const communityAPI = {
  // Get all posts with pagination and filtering
  getPosts: async (params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page);
    if (params.limit) queryParams.append('limit', params.limit);
    if (params.post_type) queryParams.append('post_type', params.post_type);
    if (params.search) queryParams.append('search', params.search);
    if (params.sort) queryParams.append('sort', params.sort);
    
    return apiRequest(`/community/posts?${queryParams.toString()}`);
  },

  // Get a single post with comments
  getPost: async (postId) => {
    return apiRequest(`/community/posts/${postId}`);
  },

  // Create a new post
  createPost: async (postData) => {
    try {
      const response = await apiRequest('/community/posts', {
        method: 'POST',
        body: JSON.stringify(postData),
      });
      
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Update a post
  updatePost: async (postId, postData) => {
    return apiRequest(`/community/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(postData),
    });
  },

  // Delete a post
  deletePost: async (postId) => {
    return apiRequest(`/community/posts/${postId}`, {
      method: 'DELETE',
    });
  },

  // Create a comment
  createComment: async (postId, commentData) => {
    return apiRequest(`/community/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  },

  // Update a comment
  updateComment: async (commentId, commentData) => {
    return apiRequest(`/community/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify(commentData),
    });
  },

  // Delete a comment
  deleteComment: async (commentId) => {
    return apiRequest(`/community/comments/${commentId}`, {
      method: 'DELETE',
    });
  },

  // Like/unlike a post
  togglePostLike: async (postId) => {
    try {
      const response = await apiRequest(`/community/posts/${postId}/like`, {
        method: 'POST',
      });
      
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Like/unlike a comment
  toggleCommentLike: async (commentId) => {
    try {
      const response = await apiRequest(`/community/comments/${commentId}/like`, {
        method: 'POST',
      });
      
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Track post view
  trackPostView: async (postId) => {
    try {
      const response = await apiRequest(`/community/posts/${postId}/view`, {
        method: 'POST',
      });
      
      return response;
    } catch (error) {
      // Don't throw error for view tracking to avoid breaking the UI
      console.warn('Failed to track post view:', error);
    }
  },
};

export default communityAPI; 