import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { 
  MessageSquare, 
  FileText, 
  CheckCircle, 
  XCircle,
  User,
  Calendar,
  Tag
} from 'lucide-react';
import { apiRequest } from '@/lib/api';

const CommunityModerationTab = () => {
  const [pendingPosts, setPendingPosts] = useState([]);
  const [pendingComments, setPendingComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectingItem, setRejectingItem] = useState(null);
  const { toast } = useToast();

  const loadPendingContent = async () => {
    try {
      setLoading(true);
      const [postsResponse, commentsResponse] = await Promise.all([
        apiRequest('/community/admin/pending-posts'),
        apiRequest('/community/admin/pending-comments')
      ]);
      
      setPendingPosts(postsResponse.posts || []);
      setPendingComments(commentsResponse.comments || []);
    } catch (error) {
      console.error('Error loading pending content:', error);
      toast({
        title: "Error",
        description: "Failed to load pending content.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (type, id) => {
    try {
      await apiRequest(`/community/admin/${type}/${id}/approve`, {
        method: 'POST'
      });
      
      toast({
        title: "Success",
        description: `${type === 'posts' ? 'Post' : 'Comment'} approved successfully!`,
      });
      
      loadPendingContent();
    } catch (error) {
      console.error('Error approving:', error);
      toast({
        title: "Error",
        description: `Failed to approve ${type === 'posts' ? 'post' : 'comment'}.`,
        variant: "destructive",
      });
    }
  };

  const handleReject = async (type, id) => {
    if (!rejectionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a rejection reason.",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiRequest(`/community/admin/${type}/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason: rejectionReason })
      });
      
      toast({
        title: "Success",
        description: `${type === 'posts' ? 'Post' : 'Comment'} rejected successfully!`,
      });
      
      setRejectionReason('');
      setRejectingItem(null);
      loadPendingContent();
    } catch (error) {
      console.error('Error rejecting:', error);
      toast({
        title: "Error",
        description: `Failed to reject ${type === 'posts' ? 'post' : 'comment'}.`,
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  useEffect(() => {
    loadPendingContent();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Loading pending content...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Community Moderation</h2>
        <Button onClick={loadPendingContent} variant="outline">
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="posts" className="w-full">
        <TabsList>
          <TabsTrigger value="posts" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Pending Posts ({pendingPosts.length})</span>
          </TabsTrigger>
          <TabsTrigger value="comments" className="flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>Pending Comments ({pendingComments.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-4">
          {pendingPosts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-gray-600 dark:text-gray-400">No pending posts to review.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingPosts.map((post) => (
                <Card key={post.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold">{post.author.name}</span>
                          <Badge variant="secondary">Pending</Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleApprove('posts', post.id)}
                          className="flex items-center space-x-1"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setRejectingItem({ type: 'posts', id: post.id })}
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject</span>
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(post.created_at)}</span>
                      <Badge variant="outline">{post.post_type}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h3 className="font-semibold mb-2">{post.title}</h3>
                    <p className="text-gray-700 dark:text-gray-300">{post.content}</p>
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex items-center space-x-2 mt-3">
                        <Tag className="h-3 w-3 text-gray-500" />
                        <div className="flex space-x-1">
                          {post.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="comments" className="space-y-4">
          {pendingComments.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-gray-600 dark:text-gray-400">No pending comments to review.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingComments.map((comment) => (
                <Card key={comment.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold">{comment.author.name}</span>
                          <Badge variant="secondary">Pending</Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleApprove('comments', comment.id)}
                          className="flex items-center space-x-1"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setRejectingItem({ type: 'comments', id: comment.id })}
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Reject</span>
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(comment.created_at)}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Original Post Information */}
                    {comment.post && (
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border-l-4 border-blue-500">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                            Original Post
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            {comment.post.post_type || 'discussion'}
                          </Badge>
                        </div>
                        <h5 className="font-medium text-sm mb-2">{comment.post.title}</h5>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-3">
                          {comment.post.content}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>By: {comment.post.author?.name || 'Unknown'}</span>
                          <span>•</span>
                          <span>{formatDate(comment.post.created_at)}</span>
                        </div>
                      </div>
                    )}
                    
                    {/* Comment Content */}
                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-sm mb-2">Comment:</h4>
                      <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Rejection Dialog */}
      {rejectingItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardHeader>
              <CardTitle>Reject {rejectingItem.type === 'posts' ? 'Post' : 'Comment'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Reason for rejection:</label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter rejection reason..."
                  rows={3}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setRejectingItem(null);
                    setRejectionReason('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleReject(rejectingItem.type, rejectingItem.id)}
                >
                  Reject
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CommunityModerationTab; 