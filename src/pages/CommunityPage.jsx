import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import communityAPI from '@/lib/communityAPI';
import CreatePostForm from '@/components/community/CreatePostForm';
import PostCard from '@/components/community/PostCard';

const CommunityPage = () => {
  const [posts, setPosts] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filters, setFilters] = useState({
    post_type: '',
    search: '',
    sort: 'newest'
  });
  const { toast } = useToast();
  const { user } = useAuth();

  // Load posts
  const loadPosts = async () => {
    try {
      setLoading(true);
      const response = await communityAPI.getPosts(filters);
      const allPosts = response.posts || [];
      
      // Separate announcements from regular posts
      const regularPosts = allPosts.filter(post => post.post_type !== 'announcement');
      const announcementPosts = allPosts.filter(post => post.post_type === 'announcement');
      
      setPosts(regularPosts);
      setAnnouncements(announcementPosts);
    } catch (error) {
      console.error('Error loading posts:', error);
      toast({
        title: "Error",
        description: "Failed to load posts. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle post creation
  const handlePostCreated = (newPost) => {
    if (newPost.post_type === 'announcement') {
      setAnnouncements(prev => [newPost, ...prev]);
    } else {
      setPosts(prev => [newPost, ...prev]);
    }
    setShowCreateForm(false);
    toast({
      title: "Post submitted!",
      description: "Your post has been submitted and is pending approval by an admin.",
    });
  };

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Load posts when filters change
  useEffect(() => {
    loadPosts();
  }, [filters]);

  // Reload posts when user logs in
  useEffect(() => {
    if (user) {
      loadPosts();
    }
  }, [user]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Community Hub</h1>
        <Button onClick={() => setShowCreateForm(true)}>
          Create Post
        </Button>
      </div>

      {/* Announcements Section */}
      {announcements.length > 0 && (
        <div className="mb-8">
          <Card className="border-2 border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📢 Announcements
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                  {announcements.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {announcements.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUser={user}
                  onPostDeleted={(postId) => {
                    setAnnouncements(prev => prev.filter(p => p.id !== postId));
                  }}
                  onPostUpdated={(updatedPost) => {
                    setAnnouncements(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
                  }}
                  onPostLiked={(postId, liked) => {
                    setAnnouncements(prev => prev.map(p => 
                      p.id === postId ? { ...p, is_liked: liked } : p
                    ));
                  }}
                />
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6">
        <Tabs value={filters.post_type} onValueChange={(value) => handleFilterChange('post_type', value)}>
          <TabsList>
            <TabsTrigger value="">All Posts</TabsTrigger>
            <TabsTrigger value="discussion">Discussions</TabsTrigger>
            <TabsTrigger value="question">Questions</TabsTrigger>
            {user?.role === 'admin' && (
              <TabsTrigger value="announcement">Announcements</TabsTrigger>
            )}
          </TabsList>
        </Tabs>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Loading posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">No posts found.</p>
            {user && (
              <Button 
                onClick={() => setShowCreateForm(true)}
                className="mt-4"
              >
                Create the first post
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={user}
              onPostDeleted={(postId) => {
                setPosts(prev => prev.filter(p => p.id !== postId));
              }}
              onPostUpdated={(updatedPost) => {
                setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
              }}
              onPostLiked={(postId, liked) => {
                setPosts(prev => prev.map(p => 
                  p.id === postId ? { ...p, is_liked: liked } : p
                ));
              }}
            />
          ))}
        </div>
      )}

      {/* Create Post Form */}
      {showCreateForm && (
        <Card className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <CardContent className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 p-6 m-4 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Create New Post</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCreateForm(false)}
              >
                ✕
              </Button>
            </div>
            <CreatePostForm
              onPostCreated={handlePostCreated}
              onCancel={() => setShowCreateForm(false)}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CommunityPage;