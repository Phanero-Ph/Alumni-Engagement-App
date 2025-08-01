import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { 
  Heart, 
  MessageCircle, 
  Eye, 
  MoreHorizontal, 
  Edit, 
  Trash2,
  User,
  Calendar,
  Tag
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import communityAPI from '@/lib/communityAPI';

const PostCard = ({ post, currentUser, onPostDeleted, onPostUpdated, onPostLiked }) => {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentContent, setEditingCommentContent] = useState('');
  const [isSubmittingCommentEdit, setIsSubmittingCommentEdit] = useState(false);
  const [isDeletingComment, setIsDeletingComment] = useState(false);
  
  const { toast } = useToast();

  // Track post view when component mounts
  useEffect(() => {
    if (currentUser) {
      communityAPI.trackPostView(post.id);
    }
  }, [post.id, currentUser]);

  const handleLike = async () => {
    if (!currentUser) {
      toast({
        title: "Authentication required",
        description: "Please log in to like posts.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsLiking(true);
      const response = await communityAPI.togglePostLike(post.id);
      
      if (onPostLiked) {
        onPostLiked(post.id, response.liked);
      }
      
      toast({
        title: response.liked ? "Post liked!" : "Post unliked",
        description: response.message,
      });
    } catch (error) {
      console.error('Error toggling like:', error);
      toast({
        title: "Error",
        description: "Failed to like/unlike post. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    
    if (!newComment.trim()) {
      toast({
        title: "Empty comment",
        description: "Please enter a comment.",
        variant: "destructive",
      });
      return;
    }

    if (!currentUser) {
      toast({
        title: "Authentication required",
        description: "Please log in to comment.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmittingComment(true);
      const response = await communityAPI.createComment(post.id, {
        content: newComment.trim(),
        is_anonymous: false
      });
      
      // Add the new comment to the post
      const updatedPost = {
        ...post,
        comments: [...(post.comments || []), response.comment],
        stats: {
          ...post.stats,
          comment_count: post.stats.comment_count + 1
        }
      };
      
      if (onPostUpdated) {
        onPostUpdated(updatedPost);
      }
      
      setNewComment('');
      toast({
        title: "Comment submitted!",
        description: "Your comment has been submitted and is pending approval.",
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      toast({
        title: "Error",
        description: "Failed to add comment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleEdit = async () => {
    if (!editContent.trim()) {
      toast({
        title: "Empty content",
        description: "Please enter some content.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmittingEdit(true);
      const response = await communityAPI.updatePost(post.id, {
        title: post.title,
        content: editContent,
        post_type: post.post_type,
        tags: post.tags,
        is_anonymous: post.is_anonymous
      });
      
      const updatedPost = {
        ...post,
        content: editContent,
        updated_at: response.post.updated_at
      };
      
      if (onPostUpdated) {
        onPostUpdated(updatedPost);
      }
      
      setIsEditing(false);
      toast({
        title: "Post updated!",
        description: "Your post has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating post:', error);
      toast({
        title: "Error",
        description: "Failed to update post. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    try {
      await communityAPI.deletePost(post.id);
      
      if (onPostDeleted) {
        onPostDeleted(post.id);
      }
      
      toast({
        title: "Post deleted!",
        description: "Your post has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting post:', error);
      toast({
        title: "Error",
        description: "Failed to delete post. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editingCommentContent.trim()) {
      toast({
        title: "Empty content",
        description: "Please enter some content.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmittingCommentEdit(true);
      await communityAPI.updateComment(commentId, {
        content: editingCommentContent
      });
      
      // Update the comment in the post's comments array
      const updatedComments = post.comments.map(comment => 
        comment.id === commentId 
          ? { ...comment, content: editingCommentContent, updated_at: new Date().toISOString() }
          : comment
      );
      
      const updatedPost = {
        ...post,
        comments: updatedComments
      };
      
      if (onPostUpdated) {
        onPostUpdated(updatedPost);
      }
      
      setEditingCommentId(null);
      setEditingCommentContent('');
      toast({
        title: "Comment updated!",
        description: "Your comment has been updated successfully.",
      });
    } catch (error) {
      console.error('Error updating comment:', error);
      toast({
        title: "Error",
        description: "Failed to update comment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingCommentEdit(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment? This action cannot be undone.')) {
      return;
    }

    try {
      setIsDeletingComment(true);
      await communityAPI.deleteComment(commentId);
      
      // Remove the comment from the post's comments array
      const updatedComments = post.comments.filter(comment => comment.id !== commentId);
      const updatedPost = {
        ...post,
        comments: updatedComments,
        stats: {
          ...post.stats,
          comment_count: post.stats.comment_count - 1
        }
      };
      
      if (onPostUpdated) {
        onPostUpdated(updatedPost);
      }
      
      toast({
        title: "Comment deleted!",
        description: "Your comment has been deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast({
        title: "Error",
        description: "Failed to delete comment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeletingComment(false);
    }
  };

  const startEditingComment = (comment) => {
    setEditingCommentId(comment.id);
    setEditingCommentContent(comment.content);
  };

  const cancelEditingComment = () => {
    setEditingCommentId(null);
    setEditingCommentContent('');
  };

  const canEdit = currentUser && (currentUser.id === post.author.id || currentUser.role === 'admin');
  const canDelete = currentUser && (currentUser.id === post.author.id || currentUser.role === 'admin');

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={post.author.profilePicture} alt={post.author.name} />
              <AvatarFallback>
                <User className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {post.author.name}
                </span>
                {!post.is_approved && (
                  <Badge variant="secondary" className="text-xs">
                    Pending Approval
                  </Badge>
                )}
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(post.created_at)}</span>
                {post.post_type && (
                  <Badge variant="secondary" className="text-xs">
                    {post.post_type}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          {(canEdit || canDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canEdit && (
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem onClick={handleDelete} className="text-red-600">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          </div>
        </CardHeader>

      <CardContent className="space-y-4">
        {/* Only show pending message for posts that are actually pending */}
        {post.is_approved === false && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
            <p className="text-yellow-800 dark:text-yellow-200 text-sm">
              ⏳ Your post is pending approval and will be visible to the community once approved by an admin.
            </p>
          </div>
        )}
        
        <div className="space-y-3">
            {isEditing ? (
          <div className="space-y-4">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={4}
              placeholder="Edit your post content..."
            />
            <div className="flex space-x-2">
              <Button
                onClick={handleEdit}
                disabled={isSubmittingEdit}
                size="sm"
              >
                {isSubmittingEdit ? 'Saving...' : 'Save'}
              </Button>
              <Button
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(post.content);
                }}
                variant="outline"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {post.title}
            </h3>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {post.content}
            </p>
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </>
        )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center space-x-1 ${
                post.is_liked ? 'text-red-500' : 'text-gray-500'
              }`}
            >
              <Heart className={`h-4 w-4 ${post.is_liked ? 'fill-current' : ''}`} />
              <span>{post.stats.like_count}</span>
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1 text-gray-500"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{post.stats.comment_count}</span>
            </Button>
            
            <div className="flex items-center space-x-1 text-gray-500 text-sm">
              <Eye className="h-4 w-4" />
              <span>{post.view_count}</span>
            </div>
          </div>
        </div>

        {showComments && (
          <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            {/* Comments List */}
            {post.comments && post.comments.length > 0 ? (
              <div className="space-y-3">
                {post.comments.map((comment) => {
                  const canEditComment = currentUser && (currentUser.id === comment.author.id || currentUser.role === 'admin');
                  const canDeleteComment = currentUser && (currentUser.id === comment.author.id || currentUser.role === 'admin');
                  const isEditingThisComment = editingCommentId === comment.id;

                  return (
                    <div key={comment.id} className="flex space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={comment.author.profilePicture} alt={comment.author.name} />
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm text-gray-900 dark:text-gray-100">
                              {comment.author.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatDate(comment.created_at)}
                            </span>
                            {!comment.is_approved && (
                              <Badge variant="secondary" className="text-xs">
                                Pending Approval
                              </Badge>
                            )}
                          </div>
                          
                          {(canEditComment || canDeleteComment) && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                  <MoreHorizontal className="h-3 w-3" />
                  </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {canEditComment && (
                                  <DropdownMenuItem onClick={() => startEditingComment(comment)}>
                                    <Edit className="mr-2 h-3 w-3" />
                                    Edit
                                  </DropdownMenuItem>
                                )}
                                {canDeleteComment && (
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteComment(comment.id)} 
                                    className="text-red-600"
                                    disabled={isDeletingComment}
                                  >
                                    <Trash2 className="mr-2 h-3 w-3" />
                                    Delete
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                        
                        {isEditingThisComment ? (
                          <div className="mt-2 space-y-2">
                            <Textarea
                              value={editingCommentContent}
                              onChange={(e) => setEditingCommentContent(e.target.value)}
                              rows={2}
                              placeholder="Edit your comment..."
                            />
                            <div className="flex space-x-2">
                              <Button
                                onClick={() => handleEditComment(comment.id)}
                                disabled={isSubmittingCommentEdit}
                                size="sm"
                              >
                                {isSubmittingCommentEdit ? 'Saving...' : 'Save'}
                  </Button>
                              <Button
                                onClick={cancelEditingComment}
                                variant="outline"
                                size="sm"
                              >
                                Cancel
              </Button>
            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                            {comment.content}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">
                No comments yet. Be the first to comment!
              </p>
            )}

            {/* Add Comment Form */}
            <form onSubmit={handleComment} className="space-y-2">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                rows={2}
                disabled={isSubmittingComment}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmittingComment || !newComment.trim()}
                >
                  {isSubmittingComment ? 'Posting...' : 'Post Comment'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </CardContent>
      </Card>
  );
};

export default PostCard;